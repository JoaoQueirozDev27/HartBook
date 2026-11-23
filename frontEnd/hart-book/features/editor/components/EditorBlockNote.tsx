'use client';

import { useMemo } from 'react';
import type { PartialBlock } from '@blocknote/core';
import { pt } from '@blocknote/core/locales';
import {
  SuggestionMenuController,
  TextAlignButton,
  getDefaultReactSlashMenuItems,
  useCreateBlockNote,
} from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';
import { filterSuggestionItems } from '@blocknote/core';

import {
  FormattingToolbar,
  FormattingToolbarController,
  BlockTypeSelect,
  blockTypeSelectItems,
  BasicTextStyleButton,
  CreateLinkButton,
} from '@blocknote/react';

type SlashMenuKey = keyof typeof pt.slash_menu;

const ALLOWED_SLASH_KEYS: SlashMenuKey[] = [
  'paragraph',
  'heading',
  'heading_2',
  'heading_3',
  'bullet_list',
  'numbered_list',
  'quote',
  'image',
  'divider'
];

const ALLOWED_BLOCK_TYPES = [
  'Parágrafo',      // Parágrafo
  'Título',        // Título 1
  'Título 2',      // Título 2
  'Título 3',      // Título 3
  'Lista com Marcadores',    // Lista com bullets
  'Lista Numerada',  // Lista numerada
  'Citação',          // Citação
];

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

  const getSlashItems = async (query: string) => {
    const allowedTitles = ALLOWED_SLASH_KEYS.map(
      (key) => editor.dictionary.slash_menu[key]?.title,
    ).filter(Boolean);

    return filterSuggestionItems(
      getDefaultReactSlashMenuItems(editor).filter((item) =>
        allowedTitles.includes(item.title),
      ),
      query,
    );
  };

  const blockTypeItems = blockTypeSelectItems(editor).filter(
                            (item) => ALLOWED_BLOCK_TYPES.includes(item.name)
                          )

  console.log();

  return (
    <BlockNoteView
      editor={editor}
      theme="light"
      slashMenu={false}
      onChange={() => onContentChange?.(JSON.stringify(editor.document))}
      formattingToolbar={false}
    >
      <FormattingToolbarController
        formattingToolbar={() => (
          <FormattingToolbar>
            <BlockTypeSelect key="blockType" items={blockTypeItems}/>

            <BasicTextStyleButton basicTextStyle="bold" key="bold" />
            <BasicTextStyleButton basicTextStyle="italic" key="italic" />
            <BasicTextStyleButton basicTextStyle="underline" key="underline" />
            <CreateLinkButton key="link" />
          </FormattingToolbar>
        )}
      />

      <SuggestionMenuController triggerCharacter="/" getItems={getSlashItems} />
    </BlockNoteView>
  );
}