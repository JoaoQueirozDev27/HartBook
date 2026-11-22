'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const EditorBlockNote = dynamic(() => import('./EditorBlockNote'), {
  ssr: false,
  loading: () => <div className="min-h-[500px] animate-pulse bg-slate-50 rounded" />,
});

interface EditorDocumentProps {
  chapterId: number;
  chapterTitle?: string;
  chapterContent?: string;
  onChapterTitleChange?: (newTitle: string) => void;
  onChapterContentChange?: (json: string) => void;
}

export function EditorDocument({
  chapterId,
  chapterTitle = '',
  chapterContent,
  onChapterTitleChange,
  onChapterContentChange,
}: EditorDocumentProps) {
  return (
    <div
      id="document-scroll-canvas"
      className="flex-1 overflow-y-auto w-full flex flex-col items-center py-12 scroll-smooth"
    >
      <article className="w-full max-w-[794px] min-h-[1123px] bg-white shadow-xl flex flex-col px-16 py-20 relative border border-slate-200/60 mb-12 rounded-sm">
        <h1
          key={`title-${chapterId}`}
          className="text-4xl font-extrabold text-slate-900 mb-8 outline-none focus:ring-0 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none"
          contentEditable
          suppressContentEditableWarning
          data-placeholder="Título do Capítulo..."
          onBlur={(e) => onChapterTitleChange?.(e.currentTarget.textContent || '')}
        >
          {chapterTitle}
        </h1>

        {/* key força remontar o editor ao trocar de capítulo */}
        <div className="flex-1 -mx-[54px]">
          <EditorBlockNote
            key={chapterId}
            initialContent={chapterContent}
            onContentChange={onChapterContentChange}
          />
        </div>
      </article>
    </div>
  );
}
