'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { CrepeBuilder } from '@milkdown/crepe';
import { commonmark } from '@milkdown/preset-commonmark';
import { gfm } from '@milkdown/preset-gfm';
import { history } from '@milkdown/plugin-history';
import { listener, listenerCtx } from '@milkdown/plugin-listener';
import { nord } from '@milkdown/theme-nord';
import { Milkdown, MilkdownProvider, useEditor } from '@milkdown/react';
import { editorViewCtx, commandsCtx } from '@milkdown/core';
import type { Editor } from '@milkdown/core';
import type { EditorView } from '@milkdown/prose/view';

import '@milkdown/theme-nord/style.css';

import { SlashProviderComponent } from './SlashProvider';

// Feature que adiciona todos os plugins necessários
const corePluginsFeature = (editor: Editor) => {
  editor.use(commonmark);
  editor.use(gfm);
  editor.use(history);
  editor.use(listener);
  editor.config((ctx) => {
    nord(ctx);
  });
};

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
  const [editorInstance, setEditorInstance] = useState<Editor | null>(null);
  const [editorView, setEditorView] = useState<EditorView | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
    editableRef.current = editable;
  }, [onChange, editable]);

  const { get, loading } = useEditor(
    useCallback((container: HTMLElement) => {
      const builder = new CrepeBuilder({ root: container, defaultValue: initialValue });
      builder.addFeature(corePluginsFeature);
      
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

  // Captura a instância do editor quando carrega
  useEffect(() => {
    if (!loading) {
      const editor = get();
      if (editor) {
        setEditorInstance(editor);
        // Captura o editorView
        editor.action((ctx) => {
          const view = ctx.get(editorViewCtx);
          if (view) setEditorView(view);
        });
      }
    }
  }, [get, loading]);

  // Atualiza editable quando muda
  useEffect(() => {
    if (editorInstance) {
      editorInstance.action((ctx) => {
        const view = ctx.get(editorViewCtx);
        if (view) {
          view.setProps({
            editable: () => editableRef.current,
          });
        }
      });
    }
  }, [editorInstance, editable]);

  // Foca o editor quando monta
  useEffect(() => {
    if (editorInstance && containerRef.current) {
      editorInstance.action((ctx) => {
        const view = ctx.get(editorViewCtx);
        view?.focus?.();
      });
    }
  }, [editorInstance]);

  // Handler para seleção de comando slash
  const handleSlashSelect = useCallback((command: any) => {
    if (editorInstance) {
      editorInstance.action((ctx) => {
        const commands = ctx.get(commandsCtx);
        command.action(commands);
      });
    }
  }, [editorInstance]);

  return (
    <div
      ref={containerRef}
      className="flex-1 outline-none text-slate-700 text-lg leading-relaxed min-h-[500px] empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none focus:ring-0 relative"
      data-placeholder={placeholder}
      onClick={(e) => {
        if (e.target === e.currentTarget && editorInstance) {
          editorInstance.action((ctx) => {
            const view = ctx.get(editorViewCtx);
            view?.focus?.();
          });
        }
      }}
    >
      <Milkdown />
      
      {/* Slash Provider - gerencia o menu / */}
      {editorView && (
        <SlashProviderComponent
          editorView={editorView}
          isEnabled={editable}
          onSelectCommand={handleSlashSelect}
        />
      )}
    </div>
  );
}

export function MilkdownEditor(props: MilkdownEditorProps) {
  return (
    <MilkdownProvider>
      <MilkdownEditorInner {...props} />
    </MilkdownProvider>
  );
}