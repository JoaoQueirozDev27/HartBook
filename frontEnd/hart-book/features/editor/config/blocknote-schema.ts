import {
  BlockNoteSchema,
  defaultBlockSpecs,
  defaultStyleSpecs,
} from '@blocknote/core';

// Blocos que NÃO queremos oferecer
const { audio, video, file, table, checkListItem, ...allowedBlocks } = defaultBlockSpecs;

// Estilos que NÃO queremos oferecer
const { textColor, backgroundColor, ...allowedStyles } = defaultStyleSpecs;

export const editorSchema = BlockNoteSchema.create({
  blockSpecs: allowedBlocks,
  styleSpecs: allowedStyles,
});