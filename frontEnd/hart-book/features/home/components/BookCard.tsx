'use client';

import React from 'react';
import { Card, CardContent } from '../../shared/ui/Card';
import { Icons } from '../../shared/ui/icons';

export interface BookCardProps {
  title: string;
  coverImage?: string;
  lastEdited?: string;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export function BookCard({ title, coverImage, lastEdited, onClick, className = '', style }: BookCardProps) {
  return (
    <Card
      className={`
        group cursor-pointer
        bg-white/80 backdrop-blur-xl backdrop-saturate-150
        border border-slate-200/50 shadow-sm
        transition-all duration-300 ease-out
        hover:shadow-xl hover:border-indigo-200/50 hover:-translate-y-1
        active:scale-[0.98] active:shadow-md active:border-indigo-300/50
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2
        ${className}
      `}
      style={style}
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); }}}
      role="button"
      aria-label={`Abrir ${title}`}
    >
      <div className="aspect-square relative overflow-hidden rounded-t-2xl bg-slate-100/50">
        {coverImage ? (
          <img
            src={coverImage}
            alt={`Capa do livro: ${title}`}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400 bg-gradient-to-br from-slate-50 to-slate-100">
            <Icons.BookOpen className="w-14 h-14 opacity-40" />
            <span className="text-sm font-medium text-slate-500 tracking-wide">Sem capa</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out" aria-hidden="true" />
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out translate-y-2 group-hover:translate-y-0">
          <button
            className="w-full bg-white/95 backdrop-blur-sm backdrop-saturate-150 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-white transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
            aria-label={`Editar ${title}`}
          >
            <Icons.Pen className="w-4 h-4" />
            <span>Editar</span>
          </button>
        </div>
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            className="p-2 bg-white/80 backdrop-blur-sm rounded-full text-slate-500 hover:text-slate-700 hover:bg-white/95 transition-all duration-200"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Mais opções para ${title}`}
          >
            <Icons.MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>
      <CardContent className="px-4 pb-4 pt-3">
        <h3 className="font-medium text-slate-950 truncate group-hover:text-indigo-600 transition-colors duration-200 tracking-tight leading-snug">{title}</h3>
        {lastEdited && (
          <p className="text-xs text-slate-400 mt-1.5 tracking-wide uppercase">Editado {lastEdited}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function EmptyBookCard({ onClick, className = '', style }: { onClick?: () => void; className?: string; style?: React.CSSProperties }) {
  return (
    <Card
      className={`
        border-2 border-dashed border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/50
        bg-white/60 backdrop-blur-xl backdrop-saturate-150
        transition-all duration-300 ease-out
        active:scale-[0.98] active:border-indigo-400 active:bg-indigo-100/50
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2
        cursor-pointer
        ${className}
      `}
      style={style}
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); }}}
      role="button"
      aria-label="Criar novo livro"
    >
      <div className="aspect-square flex flex-col items-center justify-center gap-4 text-slate-400 p-8">
        <div className="p-3 bg-indigo-100/50 rounded-2xl transition-all duration-300 group-hover:bg-indigo-100 group-hover:scale-110">
          <Icons.Plus className="w-12 h-12 opacity-60 text-indigo-600" />
        </div>
        <div className="text-center px-2">
          <span className="text-base font-semibold text-slate-700 tracking-tight block">Novo livro</span>
          <p className="text-xs text-slate-400 mt-1 tracking-wide uppercase">Clique para criar seu primeiro eBook</p>
        </div>
      </div>
    </Card>
  );
}