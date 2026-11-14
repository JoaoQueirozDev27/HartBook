'use client';

import React from 'react';
import { Card, CardContent } from '../../shared/ui/Card';
import { Icons } from '../../shared/ui/icons';

export interface BookCardProps {
  title: string;
  coverImage?: string;
  lastEdited?: string;
  onClick?: () => void;
}

export function BookCard({ title, coverImage, lastEdited, onClick }: BookCardProps) {
  return (
    <Card className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-indigo-200 hover:-translate-y-1" onClick={onClick}>
      <div className="aspect-square relative overflow-hidden rounded-t-2xl bg-slate-100">
        {coverImage ? (
          <img
            src={coverImage}
            alt={`Capa do livro: ${title}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400">
            <Icons.BookOpen className="w-16 h-16 opacity-50" />
            <span className="text-sm font-medium text-slate-500">Sem capa</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      </div>
      <CardContent className="px-4 pb-4 pt-3">
        <h3 className="font-medium text-slate-900 truncate group-hover:text-indigo-600 transition-colors">{title}</h3>
        {lastEdited && (
          <p className="text-xs text-slate-400 mt-1">Editado {lastEdited}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function EmptyBookCard({ onClick }: { onClick?: () => void }) {
  return (
    <Card className="border-2 border-dashed border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 cursor-pointer" onClick={onClick}>
      <div className="aspect-square flex flex-col items-center justify-center gap-3 text-slate-400 p-6">
        <Icons.Plus className="w-16 h-16 opacity-50" />
        <span className="text-sm font-medium text-slate-500">Novo livro</span>
        <p className="text-xs text-slate-400 text-center px-4">Clique para criar seu primeiro eBook</p>
      </div>
    </Card>
  );
}