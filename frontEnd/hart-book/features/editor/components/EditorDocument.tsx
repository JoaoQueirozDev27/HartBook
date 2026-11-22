'use client';

import { MilkdownEditor } from './MilkdownEditor';

interface EditorDocumentProps {
  chapterTitle?: string;
  onChapterTitleChange?: (newTitle: string) => void;
  onContentChange?: (content: string) => void;
}

export function EditorDocument({
  chapterTitle = '',
  onChapterTitleChange,
  onContentChange,
}: EditorDocumentProps) {
  const handleTitleBlur = (e: React.FocusEvent<HTMLHeadingElement>) => {
    const text = e.currentTarget.textContent || '';
    onChapterTitleChange?.(text);
  };

  return (
    <div
      id="document-scroll-canvas"
      className="flex-1 overflow-y-auto w-full flex flex-col items-center py-12 scroll-smooth"
    >
      {/* A4 Sheet Dimensions (~794px x 1123px at 96 DPI) */}
      <article className="w-full max-w-[794px] min-h-[1123px] bg-white shadow-xl flex flex-col px-16 py-20 relative transition-all border border-slate-200/60 mb-12 rounded-sm">
        <h1
          className="text-4xl font-extrabold text-slate-900 mb-8 outline-none focus:ring-0 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none"
          contentEditable
          suppressContentEditableWarning
          data-placeholder="Título do Capítulo..."
          onBlur={handleTitleBlur}
        >
          {chapterTitle}
        </h1>

        <MilkdownEditor
          placeholder="Pressione '/' para comandos ou comece a escrever sua história..."
          onChange={onContentChange}
        />
      </article>
    </div>
  );
}
