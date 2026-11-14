'use client';

import React from 'react';
import { Icons } from '@/features/shared/ui/icons';
import { useSidebar } from '@/features/editor/context/SidebarContext';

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
  const { isCollapsed, toggleSidebar } = useSidebar();

  return (
    <header className="h-14 flex items-center justify-between px-6 sticky top-0 bg-slate-100/90 backdrop-blur-md z-10 border-b border-slate-200/80">
      <div className="flex items-center gap-2.5">
        {isCollapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            title="Expandir barra lateral"
            className="p-1.5 hover:bg-slate-200/70 text-slate-500 hover:text-slate-900 rounded-lg transition-all active:scale-95 cursor-pointer mr-1 md:hidden"
          >
            <Icons.PanelLeft className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-center text-sm text-slate-500 font-medium">
          <span className="truncate max-w-[160px] text-slate-400">{bookTitle || 'Sem título'}</span>
          <span className="mx-2 text-slate-300">/</span>
          <span className="truncate max-w-[220px] text-slate-900 font-medium">
            {chapterTitle || 'Sem capítulo'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-400 font-medium hidden sm:block">{statusText}</span>
        <button
          type="button"
          onClick={onExport}
          className="text-sm px-4 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98] transition-all font-medium shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          Exportar
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-slate-200/70 rounded-lg text-slate-500 transition-colors cursor-pointer active:scale-95"
          title="Mais opções"
        >
          <Icons.MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
