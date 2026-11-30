'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Chapter } from '@/types/editor';
import { updateChapter } from '../handlers/update-chapter';

export type SaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

interface ChapterDraft {
  title: string;
  content: string;
  position?: number | undefined;
}

export type ChapterPatch = Partial<ChapterDraft>;

interface SaveJob {
  ebookId: number;
  chapterId: number;
  draft: ChapterDraft;
}

interface UseChapterAutosaveOptions {
  ebookId: number | null;
  chapterId: number | null;
  /** Capítulo atual vindo do estado/banco: serve de baseline */
  chapter?: Chapter;
  delay?: number;
  /** Optimistic UI: atualiza o estado local imediatamente */
  onOptimisticUpdate?: (chapterId: number, patch: ChapterPatch) => void;
}

const keyOf = (ebookId: number, chapterId: number) => `${ebookId}:${chapterId}`;
const isSame = (a?: ChapterDraft, b?: ChapterDraft) =>
  !!a && !!b && a.title === b.title && a.content === b.content;

export function useChapterAutosave({
  ebookId,
  chapterId,
  chapter,
  delay = 1500,
  onOptimisticUpdate,
}: UseChapterAutosaveOptions) {
  const [status, setStatus] = useState<SaveStatus>('idle');

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<SaveJob | null>(null);
  const isSavingRef = useRef(false);
  const draftsRef = useRef<Map<string, ChapterDraft>>(new Map());    // versão local mais recente
  const lastSavedRef = useRef<Map<string, ChapterDraft>>(new Map()); // última versão confirmada
  const chapterRef = useRef(chapter);
  chapterRef.current = chapter;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Salvamentos serializados: nunca 2 requests em paralelo.
  // Se chegar algo novo durante um envio, o loop envia logo em seguida.
  const flush = useCallback(async () => {
    clearTimer();
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      while (pendingRef.current) {
        const job = pendingRef.current;
        pendingRef.current = null;

        const key = keyOf(job.ebookId, job.chapterId);
        if (isSame(lastSavedRef.current.get(key), job.draft)) continue;

        setStatus('saving');
        const result = await updateChapter(job.ebookId, job.chapterId, {
          ...job.draft,
          position: chapterRef.current?.position,
        });

        if (!result.success) {
          if (!pendingRef.current) pendingRef.current = job; // mantém para retry
          setStatus('error');
          return;
        }
        lastSavedRef.current.set(key, job.draft);
      }
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  const update = useCallback(
    (patch: ChapterPatch, immediate = false) => {
      if (ebookId === null || chapterId === null) return;
      const key = keyOf(ebookId, chapterId);

      const base: ChapterDraft = draftsRef.current.get(key) ?? {
        title: chapterRef.current?.title ?? '',
        content: chapterRef.current?.content ?? '',
      };
      if (!lastSavedRef.current.has(key)) lastSavedRef.current.set(key, base);

      const draft = { ...base, ...patch };
      draftsRef.current.set(key, draft);

      // Nada mudou de fato (ex.: onChange disparado no load)
      if (isSame(lastSavedRef.current.get(key), draft)) {
        pendingRef.current = null;
        clearTimer();
        return;
      }

      onOptimisticUpdate?.(chapterId, patch);
      pendingRef.current = { ebookId, chapterId, draft };
      setStatus('pending');

      clearTimer();
      if (immediate) {
        void flush();
      } else {
        timerRef.current = setTimeout(() => void flush(), delay);
      }
    },
    [ebookId, chapterId, delay, flush, onOptimisticUpdate]
  );

  const saveTitle = useCallback((title: string) => update({ title }, true), [update]);
  const saveContent = useCallback((content: string) => update({ content }), [update]);

  // Ao trocar de capítulo ou desmontar: envia o que estiver pendente
  useEffect(() => {
    return () => {
      void flush();
    };
  }, [ebookId, chapterId, flush]);

  useEffect(() => {
    const handleHide = () => {
      if (document.visibilityState === 'hidden') void flush();
    };
    document.addEventListener('visibilitychange', handleHide);
    window.addEventListener('pagehide', handleHide);
    return () => {
      document.removeEventListener('visibilitychange', handleHide);
      window.removeEventListener('pagehide', handleHide);
    };
  }, [flush]);

  return { saveTitle, saveContent, status, retry: flush };
}