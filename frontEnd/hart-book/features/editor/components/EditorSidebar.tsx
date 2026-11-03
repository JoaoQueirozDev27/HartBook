'use client';

import React from 'react';
import { Icons } from '@/features/shared/ui/icons';
import { Chapter } from '@/types/editor';

interface EditorSidebarProps {
  chapters: Chapter[];
  activeChapterId: number;
  onSelectChapter: (id: number) => void;
  onAddChapter: () => void;
  bookTitle: string;
}

export function EditorSidebar({
  chapters,
  activeChapterId,
  onSelectChapter,
  onAddChapter,
  bookTitle,
}: EditorSidebarProps) {
  return (
    <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col justify-between transition-all duration-300 select-none">
      {/* Top Part: Workspace Tree */}
      <div className="flex-1 overflow-y-auto py-6">
        <div className="px-5 text-xs font-bold text-slate-400 mb-4 tracking-wider flex items-center justify-between group cursor-pointer hover:text-slate-600 transition-colors">
          <span>MEUS EBOOKS</span>
          <button
            type="button"
            onClick={onAddChapter}
            title="Criar novo capítulo"
            className="hover:text-slate-800"
          >
            <Icons.Plus />
          </button>
        </div>

        <div className="space-y-1">
          {/* Ebook Parent */}
          <div className="flex items-center gap-2 text-sm px-4 py-2 cursor-pointer text-slate-900 font-semibold bg-slate-200/50 border-r-4 border-indigo-600">
            <Icons.ChevronDown />
            <Icons.Book />
            <span className="truncate">{bookTitle || 'Sem título...'}</span>
          </div>

          {/* Chapters (Children) */}
          <div className="pl-10 space-y-1 mt-1">
            {chapters.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onSelectChapter(chapter.id)}
                className={`w-full flex items-center gap-2 text-sm px-2 py-1.5 mr-3 rounded-md cursor-pointer transition-colors text-left ${
                  activeChapterId === chapter.id
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-slate-600 hover:bg-slate-200/50'
                }`}
              >
                <Icons.FileText />
                <span className="truncate">{chapter.title}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={onAddChapter}
              className="w-full flex items-center gap-2 text-sm text-slate-500 hover:bg-slate-200/50 px-2 py-1.5 mr-3 rounded-md cursor-pointer transition-colors mt-1 text-left"
            >
              <Icons.Plus />
              <span>Adicionar Capítulo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Part: Organization & Settings */}
      <div className="border-t border-slate-200 bg-white p-3">
        <div className="space-y-1 mb-3">
          <button
            type="button"
            className="w-full flex items-center gap-2 text-sm text-slate-600 hover:bg-slate-50 p-2 rounded-md cursor-pointer transition-colors text-left"
          >
            <Icons.Settings />
            <span>Configurações</span>
          </button>
          <button
            type="button"
            className="w-full flex items-center gap-2 text-sm text-slate-600 hover:bg-slate-50 p-2 rounded-md cursor-pointer transition-colors text-left"
          >
            <Icons.Users />
            <span>Membros da Equipe</span>
          </button>
        </div>

        {/* Workspace Selector */}
        <div className="p-2 hover:bg-slate-50 rounded-md cursor-pointer flex items-center justify-between transition-colors border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 bg-indigo-600 rounded-md flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm">
              H
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold truncate text-slate-900 leading-tight">HartBook Studio</span>
              <span className="text-xs text-slate-500 font-medium">Plano Pro</span>
            </div>
          </div>
          <Icons.MoreHorizontal />
        </div>
      </div>
    </aside>
  );
}
