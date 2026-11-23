'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/features/shared/ui/icons';
import { useSidebar } from '@/features/editor/context/SidebarContext';
import { CreateEbookDialog } from './CreateEbookDialog';
import { routes } from '@/lib/routes';

export function EditorSidebar() {
  const router = useRouter();
  const {
    books,
    activeBookId,
    setActiveBookId,
    activeChapterId,
    bookTitle,
    setActiveChapterId,
    activeView,
    setActiveView,
    handleAddBook,
    handleDeleteBook,
    handleAddChapter,
    handleDeleteChapter,
    handleDuplicateChapter,
    isCollapsed,
    toggleSidebar,
  } = useSidebar();

  // Guarda o estado de expansão de cada livro pelo seu ID (por padrão, o livro ativo começa aberto)
  const [expandedBooks, setExpandedBooks] = useState<Record<number, boolean>>(() => {
    if (activeBookId === null) return {};
    return { [activeBookId]: true };
  });
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const toggleBookExpanded = (bookId: number) => {
    setExpandedBooks((prev) => ({
      ...prev,
      [bookId]: prev[bookId] === undefined ? false : !prev[bookId],
    }));
  };

  const isBookOpen = (bookId: number) => {
    return expandedBooks[bookId] ?? true;
  };

  // Filtro de busca aplicado a livros e capítulos
  const filteredBooks = useMemo(() => {
    if (!searchQuery.trim()) return books;
    const query = searchQuery.toLowerCase();
    return books
      .map((book) => {
        const titleMatches = book.title.toLowerCase().includes(query);
        const matchedChapters = book.chapters.filter((c) =>
          c.title.toLowerCase().includes(query)
        );
        if (titleMatches) {
          return book;
        }
        if (matchedChapters.length > 0) {
          return { ...book, chapters: matchedChapters };
        }
        return null;
      })
      .filter((b): b is NonNullable<typeof b> => b !== null);
  }, [books, searchQuery]);

  // Modo Recolhido (Collapsed Rail)
  if (isCollapsed) {
    return (
      <aside
        className="w-16 font-inter bg-[#fafaf9] border-r border-slate-200/80 flex flex-col items-center py-3 select-none transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] z-20 shrink-0 min-h-dvh"
        aria-label="Barra lateral recolhida"
      >
        {/* Botão de Expandir & Logo Compacto */}
        <div className="flex flex-col items-center gap-3 w-full pb-3 border-b border-slate-200/60">
          <button
            type="button"
            onClick={toggleSidebar}
            title="Expandir barra lateral"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 active:scale-95 transition-all cursor-pointer"
          >
            <Icons.PanelLeft className="w-5 h-5" />
          </button>

          <div
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white text-xs font-bold shadow-xs ring-1 ring-black/5"
            title="HartBook Studio"
          >
            H
          </div>
        </div>

        {/* Ações Rápidas em Ícones */}
        <div className="flex flex-col items-center gap-2 py-4 w-full flex-1">
          <button
            type="button"
            onClick={() => { router.push('/inicio'); toggleSidebar(); }}
            title="Início"
            className={`w-10 h-10 rounded-xl flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
              activeView === 'home'
                ? 'text-indigo-600 bg-indigo-50/80'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/60'
            }`}
          >
            <Icons.House className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => { setActiveView('books'); toggleSidebar(); }}
            title={`Livros (${books.length})`}
            className={`w-10 h-10 rounded-xl flex items-center justify-center active:scale-95 transition-all cursor-pointer relative ${
              activeView === 'books'
                ? 'text-indigo-600 bg-indigo-50/80'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/60'
            }`}
          >
            <Icons.BookOpen className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-indigo-600 text-xs font-bold text-white flex items-center justify-center shadow-xs">
              {books.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            title="Adicionar novo ebook"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50/60 active:scale-95 transition-all cursor-pointer border border-dashed border-slate-300"
          >
            <Icons.Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Rodapé Compacto */}
        <div className="mt-auto shrink-0 pt-3 border-t border-slate-200/60 flex flex-col items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-100"
            title="Salvo na nuvem"
          />
          <button
            type="button"
            onClick={toggleSidebar}
            title="Configurações"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-all cursor-pointer"
          >
            <Icons.Settings className="w-4 h-4" />
          </button>
        </div>
        <CreateEbookDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </aside>
    );
  }

  // Modo Completo (Expanded View)
  return (
    <aside
      className="w-72 font-inter bg-[#fafaf9] border-r border-slate-200/80 flex flex-col select-none transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] z-20 shrink-0 h-full overflow-hidden min-h-dvh"
      aria-label="Barra lateral do editor"
    >
      {/* 1. Header do Workspace com Seletor e Botão de Recolher */}
      <div className="p-3 border-b border-slate-200/60">
        <div className="flex items-center justify-between gap-1">
          {/* Seletor de Workspace */}
          <button
            type="button"
            className="flex-1 flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-200/60 active:scale-[0.98] transition-all cursor-pointer text-left group"
            title="Alternar workspace"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-xs ring-1 ring-black/5 group-hover:shadow-sm transition-shadow">
                H
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-slate-800 tracking-tight truncate leading-tight">
                    HartBook Studio
                  </span>
                  <span className="text-xs uppercase tracking-wider font-bold bg-indigo-50 text-indigo-600 px-1.5 py-0.2 rounded-md border border-indigo-100/80 shrink-0">
                    Pro
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-medium truncate">
                  Espaço de Produção
                </span>
              </div>
            </div>
            <Icons.ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 shrink-0 ml-1" />
          </button>

          {/* Botão de Recolher Barra Lateral */}
          <button
            type="button"
            onClick={toggleSidebar}
            title="Recolher barra lateral"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 active:scale-90 transition-all cursor-pointer shrink-0"
          >
            <Icons.PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* 2. Campo de Busca Rápida Estilo Notion */}
        <div className="mt-3 relative flex items-center">
          <Icons.Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar livros e capítulos..."
            className="w-full text-xs pl-8 pr-7 py-1.5 rounded-lg bg-slate-200/40 hover:bg-slate-200/60 focus:bg-white text-slate-700 placeholder-slate-400 border border-transparent focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 text-slate-400 hover:text-slate-600 text-xs p-0.5"
              title="Limpar busca"
            >
              ✕
            </button>
          ) : ""}
        </div>
      </div>

      {/* 3. Navegação Rápida do App */}
      <div className="px-3 pt-3 pb-2 space-y-0.5 border-b border-slate-200/60">
        <button
          type="button"
          onClick={() => router.push('/inicio')}
          className={`w-full flex items-center gap-2 text-sm px-2.5 py-1.5 rounded-lg cursor-pointer transition-all active:scale-[0.98] text-left ${
            activeView === 'home'
              ? 'bg-indigo-50/80 text-indigo-600 font-semibold shadow-xs ring-1 ring-indigo-200/50'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
          title="Ir para o início"
        >
          <Icons.House className={`w-4 h-4 ${activeView === 'home' ? 'text-indigo-600' : 'text-slate-500'}`} />
          <span className="font-medium">Início</span>
        </button>

        <button
          type="button"
          className="w-full flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors active:scale-[0.98] text-left"
          title="Templates e Diagramação"
        >
          <Icons.Layers className="w-4 h-4 text-slate-500" />
          <span className="font-medium">Modelos</span>
        </button>

      </div>

      {/* 4. Estrutura de Livros & Capítulos */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {/* Cabeçalho da Seção */}
        <div className="flex items-center justify-between px-1 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-slate-600">Livros</span>
            <span className="text-xs font-semibold px-1.5 py-0.2 bg-slate-200/60 text-slate-600 rounded-full">
              {books.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            title="Adicionar novo ebook"
            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50/70 active:scale-90 transition-all cursor-pointer"
          >
            <Icons.Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Lista de Livros */}
        <div className="space-y-2">
          {filteredBooks.length === 0 ? (
            <div className="py-4 px-2 text-center text-xs text-slate-400 italic">
              Nenhum livro encontrado
            </div>
          ) : (
            filteredBooks.map((book) => {
              const isSelectedBook = activeBookId === book.id;
              const isExpanded = isBookOpen(book.id);

              return (
                <div key={book.id} className="space-y-1">
                  {/* Item Raiz do Livro */}
                  <div
                    onClick={() => {
                      setActiveBookId(book.id);
                      if (book.chapters.length > 0) {
                        setActiveChapterId(book.chapters[0].id);
                      }
                      if (!isExpanded) {
                        toggleBookExpanded(book.id);
                      }
                      router.push(routes.editor(book.id, book.chapters[0]?.id));
                    }}
                    className={`flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-all active:scale-[0.99] group ${
                      isSelectedBook
                        ? 'bg-slate-200/60 text-slate-900 font-semibold shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-200/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden flex-1 mr-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookExpanded(book.id);
                        }}
                        className="p-0.5 rounded text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
                        title={isExpanded ? 'Recolher capítulos' : 'Expandir capítulos'}
                      >
                        <Icons.ChevronRight
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-90' : 'rotate-0'
                          }`}
                        />
                      </button>
                      <Icons.BookOpen
                        className={`w-4 h-4 shrink-0 ${
                          isSelectedBook ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                        }`}
                      />
                      <span
                        className="text-sm truncate"
                        title={book.title || 'Sem título...'}
                      >
                        {book.title || 'Sem título...'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xs text-slate-400 font-medium group-hover:text-slate-600">
                        {book.chapters.length} cap.
                      </span>

                      {/* Excluir Ebook (quando houver mais de 1) */}
                      {books.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteBook(book.id);
                          }}
                          title="Excluir ebook"
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                        >
                          <Icons.Trash className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Lista de Capítulos do Livro */}
                  {isExpanded && (
                    <div className="ml-3.5 pl-2.5 border-l border-slate-200/70 space-y-0.5">
                      {book.chapters.length === 0 ? (
                        <div className="py-2 px-2 text-xs text-slate-400 italic">
                          Nenhum capítulo neste livro
                        </div>
                      ) : (
                        book.chapters.map((chapter) => {
                          const isActive = isSelectedBook && activeChapterId === chapter.id;

                          return (
                            <div
                              key={chapter.id}
                              onClick={() => {
                                setActiveBookId(book.id);
                                setActiveChapterId(chapter.id);
                                router.push(routes.editor(book.id, chapter.id));
                              }}
                              className={`group relative flex items-center justify-between text-sm px-2.5 py-1.5 rounded-lg cursor-pointer transition-all active:scale-[0.98] ${
                                isActive
                                  ? 'bg-white text-indigo-950 font-semibold shadow-xs ring-1 ring-slate-900/5'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 font-normal'
                              }`}
                            >
                              <div className="flex items-center gap-2 overflow-hidden flex-1 mr-1">
                                <Icons.FileText
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                                  }`}
                                />
                                <span className="truncate leading-tight" title={chapter.title}>
                                  {chapter.title}
                                </span>
                              </div>

                              {/* Ações de Hover (Duplicar e Excluir capítulo) */}
                              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDuplicateChapter(chapter.id, book.id);
                                  }}
                                  title="Duplicar capítulo"
                                  className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 active:scale-90 transition-all cursor-pointer"
                                >
                                  <Icons.Copy className="w-3 h-3" />
                                </button>

                                {book.chapters.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteChapter(chapter.id, book.id);
                                    }}
                                    title="Excluir capítulo"
                                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 active:scale-90 transition-all cursor-pointer"
                                  >
                                    <Icons.Trash className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}

                      {/* Botão de Adicionar Capítulo a este Livro */}
                      <button
                        type="button"
                        onClick={() => handleAddChapter(book.id)}
                        className="w-full flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/60 hover:border-indigo-200/80 border border-dashed border-slate-200/90 rounded-lg px-2.5 py-2 mt-1.5 transition-all cursor-pointer active:scale-[0.98] text-left"
                      >
                        <Icons.Plus className="w-3.5 h-3.5 text-slate-400" />
                        <span>Adicionar Capítulo</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 5. Rodapé: Status de Salvamento na Nuvem & Perfil */}
      <div className="mt-auto shrink-0 p-3 border-t border-slate-200/60 bg-white/50 backdrop-blur-xs flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-xs font-medium text-slate-500">Salvo na nuvem</span>
          </div>
          <span className="text-xs text-slate-400 font-medium">v1.2.0</span>
        </div>

        {/* Perfil do Usuário */}
        <div className="flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-200/50 transition-colors cursor-pointer">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white font-semibold text-xs flex items-center justify-center shrink-0 shadow-xs">
              P
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-slate-800 truncate leading-tight">
                Pedro
              </span>
              <span className="text-xs text-slate-400 truncate">pedro@hartbook.com</span>
            </div>
          </div>
          <Icons.Settings className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </div>
      </div>
      <CreateEbookDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </aside>
  );
}
