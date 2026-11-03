'use client';

import React, { useRef, useEffect } from 'react';
import { Icons } from '@/features/shared/ui/icons';
import { EbookProperties } from '@/types/editor';

interface EditorPropertiesPanelProps {
  title: string;
  onTitleChange: (title: string) => void;
  properties: EbookProperties;
  onPropertiesChange: (properties: EbookProperties) => void;
  showProperties: boolean;
  onToggleShowProperties: () => void;
}

export function EditorPropertiesPanel({
  title,
  onTitleChange,
  properties,
  onPropertiesChange,
  showProperties,
  onToggleShowProperties,
}: EditorPropertiesPanelProps) {
  const titleTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = 'auto';
      titleTextareaRef.current.style.height = `${titleTextareaRef.current.scrollHeight}px`;
    }
  }, [title]);

  const handleFieldChange = (field: keyof EbookProperties, value: string) => {
    onPropertiesChange({
      ...properties,
      [field]: value,
    });
  };

  return (
    <div
      className={`flex-shrink-0 flex flex-col border-b border-slate-100 transition-all duration-300 ${
        showProperties ? 'max-h-[60%]' : ''
      }`}
    >
      <div className={`p-6 ${showProperties ? 'overflow-y-auto' : ''}`}>
        <div className="mb-4">
          <label className="text-xs font-bold text-slate-400 mb-3 block uppercase tracking-wider">
            Configurações do Ebook
          </label>
          <textarea
            ref={titleTextareaRef}
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="text-2xl leading-tight font-bold w-full outline-none text-slate-900 placeholder-slate-300 bg-transparent resize-none overflow-hidden"
            placeholder="Sem Título"
            rows={1}
          />
          <button
            type="button"
            onClick={onToggleShowProperties}
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            {showProperties ? 'Ocultar detalhes' : 'Mostrar detalhes da obra'}
            {showProperties ? <Icons.ChevronUp /> : <Icons.ChevronDown />}
          </button>
        </div>

        {showProperties && (
          <div className="space-y-6 mt-6 pt-6 border-t border-slate-100 transition-all">
            {/* Prop: Tema */}
            <div>
              <label className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-2">
                <Icons.Tag /> Tema
              </label>
              <input
                type="text"
                value={properties.tema}
                onChange={(e) => handleFieldChange('tema', e.target.value)}
                className="w-full text-sm outline-none text-slate-900 bg-slate-50 hover:bg-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 border border-slate-200 px-3 py-2 rounded-md transition-all"
              />
            </div>

            {/* Prop: Público-alvo */}
            <div>
              <label className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-2">
                <Icons.Users /> Público-alvo
              </label>
              <input
                type="text"
                value={properties.publico}
                onChange={(e) => handleFieldChange('publico', e.target.value)}
                className="w-full text-sm outline-none text-slate-900 bg-slate-50 hover:bg-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 border border-slate-200 px-3 py-2 rounded-md transition-all"
              />
            </div>

            {/* Prop: Linguagem */}
            <div>
              <label className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-2">
                <Icons.MessageSquare /> Linguagem
              </label>
              <input
                type="text"
                value={properties.linguagem}
                onChange={(e) => handleFieldChange('linguagem', e.target.value)}
                className="w-full text-sm outline-none text-slate-900 bg-slate-50 hover:bg-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 border border-slate-200 px-3 py-2 rounded-md transition-all"
              />
            </div>

            {/* Prop: Design/Cores */}
            <div>
              <label className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-2">
                <Icons.Palette /> Estilo / Cores
              </label>
              <span className="inline-block px-3 py-1.5 bg-slate-50 text-slate-700 rounded-md text-sm font-medium cursor-pointer hover:bg-slate-100 transition-colors border border-slate-200 w-full text-left">
                {properties.cores}
              </span>
            </div>

            {/* Prop: Docs Base */}
            <div>
              <label className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-2">
                <Icons.File /> Documentos Base
              </label>
              <button
                type="button"
                className="flex items-center justify-center gap-1.5 w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-600 cursor-pointer hover:bg-slate-50 shadow-sm transition-all"
              >
                <Icons.Plus /> Anexar arquivo
              </button>
            </div>

            {/* Prop: Regras */}
            <div>
              <label className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-2">
                <Icons.Settings /> Regras (Prompt IA)
              </label>
              <textarea
                value={properties.regras}
                onChange={(e) => handleFieldChange('regras', e.target.value)}
                className="w-full text-sm outline-none text-slate-900 bg-slate-50 hover:bg-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 border border-slate-200 px-3 py-2 rounded-md transition-all resize-y min-h-[100px]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
