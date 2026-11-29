'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { updateChapterContent } from '../handlers/update-chapter-content';

export type SaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

interface SaveJob {
  ebookId: number;
  chapterId: number;
  content: string;
}

interface UseChapterAutosaveOptions {
  ebookId: number | null;
  chapterId: number | null;
  /** Conteúdo vindo do banco; serve de baseline para não salvar à toa */
  initialContent?: string;
  delay?: number;
  /** Optimistic UI: atualiza o estado local imediatamente */
  onOptimisticUpdate?: (chapterId: number, content: string) => void;
}

const keyOf = (ebookId: number, chapterId: number) => `${ebookId}:${chapterId}`;

export function useChapterAutosave({
  ebookId,
  chapterId,
  initialContent,
  delay = 1500,
  onOptimisticUpdate,
}: UseChapterAutosaveOptions) {
  const [status, setStatus] = useState<SaveStatus>('idle');

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<SaveJob | null>(null);          // último conteúdo ainda não enviado
  const lastSavedRef = useRef<Map<string, string>>(new Map()); // última versão confirmada por capítulo
  const isSavingRef = useRef(false);

  // Baseline: o conteúdo inicial conta como "já salvo"
  useEffect(() => {
    if (ebookId === null || chapterId === null) return;
    const key = keyOf(ebookId, chapterId);
    if (!lastSavedRef.current.has(key)) {
      lastSavedRef.current.set(key, initialContent ?? '');
    }
  }, [ebookId, chapterId, initialContent]);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Envia o pendente. Salvamentos são serializados: nunca há 2 requests em paralelo,
  // e se chegar conteúdo novo durante um envio, o loop envia logo em seguida.
  const flush = useCallback(async () => {
    clearTimer();
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      while (pendingRef.current) {
        const job = pendingRef.current;
        pendingRef.current = null;

        const key = keyOf(job.ebookId, job.chapterId);
        if (lastSavedRef.current.get(key) === job.content) continue;

        setStatus('saving');
        const result = await updateChapterContent(job.ebookId, job.chapterId, job.content);

        if (!result.success) {
          // Mantém para retry, a menos que já exista algo mais novo
          if (!pendingRef.current) pendingRef.current = job;
          setStatus('error');
          return;
        }
        lastSavedRef.current.set(key, job.content);
      }
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  const onContentChange = useCallback(
    (content: string) => {
      if (ebookId === null || chapterId === null) return;

      // Sem mudança real em relação ao último salvo (ex.: onChange disparado no load)
      if (lastSavedRef.current.get(keyOf(ebookId, chapterId)) === content) {
        pendingRef.current = null;
        clearTimer();
        return;
      }

      onOptimisticUpdate?.(chapterId, content);
      pendingRef.current = { ebookId, chapterId, content };
      setStatus('pending');

      clearTimer();
      timerRef.current = setTimeout(() => void flush(), delay);
    },
    [ebookId, chapterId, delay, flush, onOptimisticUpdate]
  );

  // Ao trocar de capítulo ou desmontar: envia o que estiver pendente
  useEffect(() => {
    return () => {
      void flush();
    };
  }, [ebookId, chapterId, flush]);

  // Ao esconder/fechar a aba: tenta enviar também
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') void flush();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handleVisibility);
    };
  }, [flush]);

  return { onContentChange, status, retry: flush };
}