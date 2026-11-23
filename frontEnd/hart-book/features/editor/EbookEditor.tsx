'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { EditorNavbar } from './components/EditorNavbar';
import { EditorAiChatWidget, type EditorAiChatWidgetRef } from './components/EditorAiChatWidget';
import { Chapter, EbookProperties, ChatMessage } from '@/types/editor';
import { useSidebar } from './context/SidebarContext';

import dynamic from 'next/dynamic';

const INITIAL_PROPERTIES: EbookProperties = {
  tema: 'Tecnologia & Programação',
  publico: 'Desenvolvedores Sêniores',
  linguagem: 'Técnica / Didática',
  regras: 'Sem jargões desnecessários, focar em exemplos reais.',
  cores: 'Tema Dark (Azul e Cinza)',
};

const EditorBlockNote = dynamic(() => import('./components/EditorBlockNote'), {
  ssr: false,
  loading: () => <div className="min-h-[500px] animate-pulse bg-slate-50 rounded" />,
});

function EbookEditorInner({ bookId, chapterId }: { bookId?: string; chapterId?: string }) {
  const { books, activeBookId, setActiveBookId, chapters, activeChapterId, setActiveChapterId, setChapters, setBookTitle } = useSidebar();
  const chatWidgetRef = useRef<EditorAiChatWidgetRef | null>(null);

  // #region: Efeitos para sincronizar bookId e chapterId com o estado global
  useEffect(() => {
    if (bookId) {
      const parsedBookId = Number(bookId);
      if (!isNaN(parsedBookId)) {
        if (activeBookId !== parsedBookId) {
          setActiveBookId(parsedBookId);
        }
        const currentBook = books.find((b) => b.id === parsedBookId);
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
        }
      }
    }
  }, [bookId, activeBookId, books, setActiveBookId]);

  useEffect(() => {
    if (chapterId) {
      const parsedChapterId = Number(chapterId);
      
      if (!isNaN(parsedChapterId) && activeChapterId !== parsedChapterId) {
        setActiveChapterId(parsedChapterId);
      }
    }
  }, [chapterId, activeChapterId, setActiveChapterId]);

  // #endregion

  //TODO: Trazer título e conteúdo do capítulo do banco
  //TODO: Trazer o markdown pronto do banco
  //TODO: IA gerar conteúdo do capítulo e alterar o conteúdo do editor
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

  //TODO: Alterar o título do capítulo no banco de dados ao alterar o título no editor
  const handleChapterTitleChange = useCallback((newTitle: string) => {
    if (!newTitle.trim()) return;

    setChapters((prev: Chapter[]) =>
      prev.map((chap: Chapter) => (chap.id === activeChapterId ? { ...chap, title: newTitle } : chap))
    );

  }, [activeChapterId, setChapters]);

  //chat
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
        
        <div
          id="document-scroll-canvas"
          className="flex-1 overflow-y-auto w-full flex flex-col items-center py-12 scroll-smooth"
        >
          <article className="w-full max-w-[794px] min-h-[1123px] bg-white shadow-xl flex flex-col px-16 py-20 relative border border-slate-200/60 mb-12 rounded-sm">
            <h1
              className="text-4xl font-extrabold text-slate-900 mb-8 outline-none focus:ring-0 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none"
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Título do Capítulo..."
              onBlur={(e) => handleChapterTitleChange(e.currentTarget.textContent || '')}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault(); // Evita criar nova linha no contentEditable
                  e.currentTarget.blur(); // Dispara onBlur para salvar
                }
              }}
            >
              {activeChapter?.title}
            </h1>

            {/* key força remontar o editor ao trocar de capítulo */}
            <div className="flex-1 -mx-[54px]">
              <EditorBlockNote
                key={chapterId}
                //initialContent={chapterContent}
                //onContentChange={onChapterContentChange}
              />
            </div>
          </article>
        </div>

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

export function EbookEditor({ bookId, chapterId }: { bookId?: string; chapterId?: string }) {
  return <EbookEditorInner bookId={bookId} chapterId={chapterId} />;
}