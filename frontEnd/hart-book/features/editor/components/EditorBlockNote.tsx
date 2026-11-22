'use client';

import { useMemo } from 'react';
import type { PartialBlock } from '@blocknote/core';
import { pt } from '@blocknote/core/locales';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';

interface EditorBlockNoteProps {
  /** Conteúdo salvo do capítulo: JSON string de blocos */
  initialContent?: string;
  onContentChange?: (json: string) => void;
}

function parseContent(raw?: string): PartialBlock[] | undefined {
  if (!raw) return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    // BlockNote lança erro se receber array vazio
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as PartialBlock[])
      : undefined;
  } catch {
    return undefined;
  }
}

export default function EditorBlockNote({
  initialContent,
  onContentChange,
}: EditorBlockNoteProps) {
  // initialContent só é lido na criação do editor
  const initialBlocks = useMemo(() => parseContent(initialContent), []); // eslint-disable-line react-hooks/exhaustive-deps

  const editor = useCreateBlockNote({
    initialContent: initialBlocks,
    dictionary: pt, // menus e slash commands em português
  });

  return (
    <BlockNoteView
      editor={editor}
      theme="light"
      onChange={() => onContentChange?.(JSON.stringify(editor.document))}
    />
  );
}