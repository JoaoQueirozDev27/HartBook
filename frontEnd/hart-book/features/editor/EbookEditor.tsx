'use client';

import React, { useState } from 'react';
import { EditorSidebar } from './components/EditorSidebar';
import { EditorNavbar } from './components/EditorNavbar';
import { EditorDocument } from './components/EditorDocument';
import { EditorPropertiesPanel } from './components/EditorPropertiesPanel';
import { EditorAiChat } from './components/EditorAiChat';
import { Chapter, EbookProperties, ChatMessage } from '@/types/editor';

const INITIAL_PROPERTIES: EbookProperties = {
  tema: 'Tecnologia & Programação',
  publico: 'Desenvolvedores Sêniores',
  linguagem: 'Técnica / Didática',
  regras: 'Sem jargões desnecessários, focar em exemplos reais.',
  cores: 'Tema Dark (Azul e Cinza)',
};

const INITIAL_CHAPTERS: Chapter[] = [
  { id: 1, title: 'Introdução à Arquitetura' },
  { id: 2, title: 'Padrões de Projeto' },
  { id: 3, title: 'Microsserviços' },
];

export function EbookEditor() {
  const [title, setTitle] = useState('O Guia Definitivo de Arquitetura de Software');
  const [properties, setProperties] = useState<EbookProperties>(INITIAL_PROPERTIES);
  const [chapters, setChapters] = useState<Chapter[]>(INITIAL_CHAPTERS);
  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const [showProperties, setShowProperties] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'ai',
      text: 'Olá! Sou seu assistente de escrita HartBook. Como posso ajudar com o seu capítulo hoje?',
    },
  ]);

  const activeChapter = chapters.find((c) => c.id === activeChapterId) || chapters[0];

  const handleAddChapter = () => {
    const newId = chapters.length > 0 ? Math.max(...chapters.map((c) => c.id)) + 1 : 1;
    const newChapter: Chapter = {
      id: newId,
      title: `Capítulo ${newId}`,
    };
    setChapters([...chapters, newChapter]);
    setActiveChapterId(newId);
  };

  const handleChapterTitleChange = (newTitle: string) => {
    if (!newTitle.trim()) return;
    setChapters((prev) =>
      prev.map((chap) => (chap.id === activeChapterId ? { ...chap, title: newTitle } : chap))
    );
  };

  const handleSendMessage = (text: string) => {
    const userMsg: ChatMessage = { id: Date.now(), role: 'user', text };
    setChatMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'ai',
          text: `Entendido! Analisando suas diretrizes ("${properties.tema}") para o capítulo "${activeChapter?.title}". Aqui estão algumas recomendações estruturais para enriquecer seu texto...`,
        },
      ]);
    }, 800);
  };

  const handleExport = () => {
    alert('Exportação iniciada! Gerando arquivos PDF, EPUB e MOBI a partir da sua obra.');
  };

  return (
    <div className="flex h-screen w-full bg-white font-sans text-slate-900 overflow-hidden selection:bg-indigo-100">
      {/* Sidebar Esquerda: Navegação e Capítulos */}
      <EditorSidebar
        chapters={chapters}
        activeChapterId={activeChapterId}
        onSelectChapter={setActiveChapterId}
        onAddChapter={handleAddChapter}
        bookTitle={title}
      />

      {/* Área Central: Navbar e Documento A4 */}
      <main className="flex-1 flex flex-col relative h-full bg-slate-100 shadow-[inset_0_0_15px_rgba(0,0,0,0.03)] z-0 min-w-0">
        <EditorNavbar
          bookTitle={title}
          chapterTitle={activeChapter?.title}
          onExport={handleExport}
        />
        <EditorDocument
          chapterTitle={activeChapter?.title}
          onChapterTitleChange={handleChapterTitleChange}
        />
      </main>

      {/* Sidebar Direita: Metadados da Obra & Assistente IA */}
      <aside className="w-80 bg-white border-l border-slate-200 flex flex-col h-full flex-shrink-0 z-10 shadow-[-4px_0_15px_rgba(0,0,0,0.02)]">
        <EditorPropertiesPanel
          title={title}
          onTitleChange={setTitle}
          properties={properties}
          onPropertiesChange={setProperties}
          showProperties={showProperties}
          onToggleShowProperties={() => setShowProperties(!showProperties)}
        />
        <EditorAiChat
          messages={chatMessages}
          onSendMessage={handleSendMessage}
        />
      </aside>
    </div>
  );
}
