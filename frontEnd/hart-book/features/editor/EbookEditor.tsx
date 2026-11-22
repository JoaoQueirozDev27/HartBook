'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { EditorNavbar } from './components/EditorNavbar';
import { EditorDocument } from './components/EditorDocument';
import { EditorAiChatWidget, type EditorAiChatWidgetRef } from './components/EditorAiChatWidget';
import { Chapter, EbookProperties, ChatMessage } from '@/types/editor';
import { useSidebar } from './context/SidebarContext';

const INITIAL_PROPERTIES: EbookProperties = {
  tema: 'Tecnologia & Programação',
  publico: 'Desenvolvedores Sêniores',
  linguagem: 'Técnica / Didática',
  regras: 'Sem jargões desnecessários, focar em exemplos reais.',
  cores: 'Tema Dark (Azul e Cinza)',
};

function EbookEditorInner({ bookId }: { bookId?: string }) {
  const { books, activeBookId, setActiveBookId, chapters, activeChapterId, setActiveChapterId, setChapters, setBookTitle } = useSidebar();
  const chatWidgetRef = useRef<EditorAiChatWidgetRef | null>(null);

  useEffect(() => {
    if (bookId) {
      const parsedId = Number(bookId);
      if (!isNaN(parsedId)) {
        if (activeBookId !== parsedId) {
          setActiveBookId(parsedId);
        }
        const currentBook = books.find((b) => b.id === parsedId);
        if (currentBook) {
          setTitle(currentBook.title);
          if (currentBook.metadata) {
            setProperties((prev) => ({
              ...prev,
              tema: currentBook.metadata?.tema || prev.tema,
              publico: currentBook.metadata?.publico || prev.publico,
              linguagem: currentBook.metadata?.linguagem || prev.linguagem,
            }));
          }
          if (currentBook.chapters.length > 0 && activeChapterId === null) {
            setActiveChapterId(currentBook.chapters[0].id);
          }
        }
      }
    }
  }, [bookId, activeBookId, books, setActiveBookId, activeChapterId, setActiveChapterId]);

  const [title, setTitle] = useState('O Guia Definitivo de Arquitetura de Software');
  const [properties, setProperties] = useState<EbookProperties>(INITIAL_PROPERTIES);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'ai',
      text: 'Olá! Sou seu assistente de escrita HartBook. Como posso ajudar com o seu capítulo hoje?',
    },
  ]);

  const activeChapter = chapters.find((c) => c.id === activeChapterId) || chapters[0];

  const handleChapterTitleChange = useCallback((newTitle: string) => {
    if (!newTitle.trim()) return;
    setChapters((prev: Chapter[]) =>
      prev.map((chap: Chapter) => (chap.id === activeChapterId ? { ...chap, title: newTitle } : chap))
    );
  }, [activeChapterId, setChapters]);

  const handleSendMessage = useCallback((text: string) => {
    const userMsg: ChatMessage = { id: Date.now(), role: 'user', text };
    setChatMessages((prev) => [...prev, userMsg]);
  }, []);

  const handleExport = useCallback(() => {
    alert('Exportação iniciada! Gerando arquivos PDF, EPUB e MOBI a partir da sua obra.');
  }, []);

  return (
    <div className="flex h-screen w-full bg-white font-sans text-slate-900 overflow-hidden selection:bg-indigo-100 relative">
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

      {/* AI Chat Widget - Floating button + expandable panel */}
      <EditorAiChatWidget
        ref={chatWidgetRef}
        messages={chatMessages}
        onSendMessage={handleSendMessage}
      />
    </div>
  );
}

export function EbookEditor({ bookId }: { bookId?: string }) {
  return <EbookEditorInner bookId={bookId} />;
}