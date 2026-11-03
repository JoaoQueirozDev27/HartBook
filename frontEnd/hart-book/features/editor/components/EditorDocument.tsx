'use client';

import React, { useRef } from 'react';

interface EditorDocumentProps {
  chapterTitle?: string;
  onChapterTitleChange?: (newTitle: string) => void;
}

export function EditorDocument({
  chapterTitle = '',
  onChapterTitleChange,
}: EditorDocumentProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  const handlePageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).id === 'document-scroll-canvas' && editorRef.current) {
      editorRef.current.focus();
    }
  };

  return (
    <div
      id="document-scroll-canvas"
      className="flex-1 overflow-y-auto w-full flex flex-col items-center py-12 scroll-smooth"
      onClick={handlePageClick}
    >
      {/* A4 Sheet Dimensions (~794px x 1123px at 96 DPI) */}
      <article className="w-full max-w-[794px] min-h-[1123px] bg-white shadow-xl flex flex-col px-16 py-20 relative transition-all border border-slate-200/60 mb-12 rounded-sm">
        <h1
          className="text-4xl font-extrabold text-slate-900 mb-8 outline-none focus:ring-0 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none"
          contentEditable
          suppressContentEditableWarning
          data-placeholder="Título do Capítulo..."
          onBlur={(e) => {
            const text = e.currentTarget.textContent || '';
            onChapterTitleChange?.(text);
          }}
        >
          {chapterTitle}
        </h1>

        <div
          id="editor-container"
          ref={editorRef}
          className="flex-1 outline-none text-slate-700 text-lg leading-relaxed whitespace-pre-wrap min-h-[500px] empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none focus:ring-0"
          contentEditable
          suppressContentEditableWarning
          data-placeholder="Pressione '/' para comandos ou comece a escrever sua história..."
        />
      </article>
    </div>
  );
}
