'use client';

import { useEffect } from 'react';
import type { PartialBlock } from '@blocknote/core';
import { pt } from '@blocknote/core/locales';
import {
  SuggestionMenuController,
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

export default function EditorBlockNote({
  initialContent,
  onContentChange,
}: EditorBlockNoteProps) {
  
  const editor = useCreateBlockNote({
    dictionary: pt, // menus e slash commands em português
  });
  
  // Inicializando com o conteúdo existente
  useEffect(() => {
    if(initialContent === undefined) return;

    const blocks = editor.tryParseMarkdownToBlocks(initialContent);
    editor.replaceBlocks(editor.document, blocks);

  }, [editor]);

  // #region: Menu Items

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

  // #endregion

  return (
    <BlockNoteView
      editor={editor}
      theme="light"
      slashMenu={false}
      onChange={async () => {
        const markdown = await editor.blocksToMarkdownLossy(editor.document);
        onContentChange?.(markdown);
      }}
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