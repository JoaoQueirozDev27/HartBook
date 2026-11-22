'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { CrepeBuilder } from '@milkdown/crepe';
import { commonmark } from '@milkdown/preset-commonmark';
import { gfm } from '@milkdown/preset-gfm';
import { history } from '@milkdown/plugin-history';
import { listener } from '@milkdown/plugin-listener';
import { nord } from '@milkdown/theme-nord';
import { MilkdownProvider, useEditor } from '@milkdown/react';
import { editorViewOptionsCtx } from '@milkdown/core';
import type { EditorState } from '@milkdown/prose/state';
import type { Slice } from '@milkdown/ctx';
import type { DirectEditorProps } from '@milkdown/prose/view';

type EditorOptions = Omit<DirectEditorProps, 'state'>;

import '@milkdown/theme-nord/style.css';

interface MilkdownEditorProps {
  initialValue?: string;
  onChange?: (markdown: string) => void;
  placeholder?: string;
  editable?: boolean;
}

function MilkdownEditorInner({
  initialValue = '',
  onChange,
  placeholder = 'Pressione \'/\' para comandos ou comece a escrever...',
  editable = true,
}: MilkdownEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const editableRef = useRef(editable);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
    editableRef.current = editable;
  }, [onChange, editable]);

  const { get, loading } = useEditor(
    useCallback((container: HTMLElement) => {
      const builder = new CrepeBuilder({ root: container, defaultValue: initialValue });
      
      // Adiciona as features/plugins necessárias
      builder.addFeature(commonmark as any);
      builder.addFeature(gfm as any);
      builder.addFeature(history as any);
      builder.addFeature(listener as any);
      builder.addFeature(nord as any);
      
      // Configura listener para mudanças
      builder.on((api) => {
        api.markdownUpdated((_ctx: any, markdown: string, prevMarkdown: string) => {
          if (markdown !== prevMarkdown) {
            onChangeRef.current?.(markdown);
          }
        });
      });

      return builder;
    }, [initialValue]),
    []
  );

  // Atualiza editable quando muda
  useEffect(() => {
    if (!loading) {
      const editor = get();
      if (editor) {
        editor.action((ctx) => {
          const slice = ctx.get(editorViewOptionsCtx) as Slice<Partial<EditorOptions>>;
          const currentOptions = slice.get();
          slice.set({
            ...currentOptions,
            editable: (state: EditorState) => editableRef.current,
          });
        });
      }
    }
  }, [get, loading, editable]);

  if (loading || !containerRef.current) {
    return (
      <div
        ref={containerRef}
        className="flex-1 outline-none text-slate-700 text-lg leading-relaxed min-h-[500px] empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none focus:ring-0"
        data-placeholder={placeholder}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 outline-none text-slate-700 text-lg leading-relaxed min-h-[500px] empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none focus:ring-0"
      data-placeholder={placeholder}
    />
  );
}

export function MilkdownEditor(props: MilkdownEditorProps) {
  return (
    <MilkdownProvider>
      <MilkdownEditorInner {...props} />
    </MilkdownProvider>
  );
}