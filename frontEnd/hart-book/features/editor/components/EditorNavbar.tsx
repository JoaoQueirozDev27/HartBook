'use client';

import React from 'react';
import { Icons } from '@/features/shared/ui/icons';

interface EditorNavbarProps {
  bookTitle: string;
  chapterTitle?: string;
  onExport?: () => void;
  statusText?: string;
}

export function EditorNavbar({
  bookTitle,
  chapterTitle,
  onExport,
  statusText = 'Salvo automaticamente',
}: EditorNavbarProps) {
  return (
    <header className="h-14 flex items-center justify-between px-6 sticky top-0 bg-slate-100/90 backdrop-blur-md z-10 border-b border-slate-200">
      <div className="flex items-center text-sm text-slate-500 font-medium">
        <span className="truncate max-w-[150px] text-slate-400">{bookTitle || 'Sem título'}</span>
        <span className="mx-2 text-slate-300">/</span>
        <span className="truncate max-w-[200px] text-slate-900 font-medium">
          {chapterTitle || 'Sem capítulo'}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-400 font-medium hidden sm:block">{statusText}</span>
        <button
          type="button"
          onClick={onExport}
          className="text-sm px-4 py-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-medium shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          Exportar
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-slate-200 rounded-md text-slate-500 transition-colors cursor-pointer"
          title="Mais opções"
        >
          <Icons.MoreHorizontal />
        </button>
      </div>
    </header>
  );
}
