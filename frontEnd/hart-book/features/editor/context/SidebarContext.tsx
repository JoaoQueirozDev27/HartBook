'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Chapter, EbookMetadata } from '@/types/editor';
import { useRouter } from 'next/navigation';

export interface Book {
  id: number;
  title: string;
  chapters: Chapter[];
  metadata?: EbookMetadata;
}

export type ActiveView = 'home' | 'books';

interface SidebarContextType {
  books: Book[];
  activeBookId: number | null;
  chapters: Chapter[];
  activeChapterId: number | null;
  bookTitle: string;
  activeView: ActiveView;
  setBooks: React.Dispatch<React.SetStateAction<Book[]>>;
  setActiveBookId: React.Dispatch<React.SetStateAction<number | null>>;
  setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
  setActiveChapterId: React.Dispatch<React.SetStateAction<number | null>>;
  setBookTitle: React.Dispatch<React.SetStateAction<string>>;
  setActiveView: React.Dispatch<React.SetStateAction<ActiveView>>;
  handleAddBook: (metadata?: EbookMetadata) => number;
  handleDeleteBook: (id: number) => void;
  handleAddChapter: (targetBookId?: number) => void;
  handleDeleteChapter: (id: number, targetBookId?: number) => void;
  handleDuplicateChapter: (id: number, targetBookId?: number) => void;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType | null>(null);

interface SidebarProviderProps {
  children: ReactNode;
  initialChapters?: Chapter[];
}

export function SidebarProvider({ children, initialChapters = [] }: SidebarProviderProps) {
  const router = useRouter();
  const defaultInitialChapters: Chapter[] = initialChapters.length > 0 ? initialChapters : [
    { id: 1, title: 'Introdução à Arquitetura' },
    { id: 2, title: 'Padrões de Projeto' },
    { id: 3, title: 'Microsserviços' },
  ];

  const [books, setBooks] = useState<Book[]>([
    {
      id: 1,
      title: 'O Guia Definitivo de Arquitetura de Software',
      chapters: defaultInitialChapters,
    },
  ]);
  const [activeBookId, setActiveBookId] = useState<number | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<number | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('books');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  // Livro ativo
  const activeBook = activeBookId !== null ? books.find((b) => b.id === activeBookId) : null;
  const chapters = activeBook ? activeBook.chapters : [];
  const bookTitle = activeBook ? activeBook.title : '';

  const toggleSidebar = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const setBookTitle = useCallback((newTitle: string | React.SetStateAction<string>) => {
    if (activeBookId === null) return;
    setBooks((prevBooks) =>
      prevBooks.map((b) => {
        if (b.id === activeBookId) {
          const updatedTitle = typeof newTitle === 'function' ? newTitle(b.title) : newTitle;
          return { ...b, title: updatedTitle };
        }
        return b;
      })
    );
  }, [activeBookId]);

  const setChapters = useCallback((newChapters: Chapter[] | React.SetStateAction<Chapter[]>) => {
    if (activeBookId === null) return;
    setBooks((prevBooks) =>
      prevBooks.map((b) => {
        if (b.id === activeBookId) {
          const updated = typeof newChapters === 'function' ? newChapters(b.chapters) : newChapters;
          return { ...b, chapters: updated };
        }
        return b;
      })
    );
  }, [activeBookId]);

  // Adicionar novo Ebook
  const handleAddBook = useCallback((meta?: EbookMetadata): number => {
    let createdId = 1;
    setBooks((prev) => {
      const newBookId = prev.length > 0 ? Math.max(...prev.map((b) => b.id)) + 1 : 1;
      createdId = newBookId;
      const initialBookChapters: Chapter[] = [
        { id: 1, title: 'Capítulo 1: Introdução' },
      ];
      const newBook: Book = {
        id: newBookId,
        title: meta?.title?.trim() || ('Novo Ebook ' + newBookId),
        chapters: initialBookChapters,
        metadata: meta,
      };
      setActiveBookId(newBookId);
      setActiveChapterId(1);
      return [...prev, newBook];
    });
    return createdId;
  }, []);

  const handleDeleteBook = useCallback((bookIdToDelete: number) => {
    setBooks((prev) => {
      if (prev.length <= 1) return prev;
      const updated = prev.filter((b) => b.id !== bookIdToDelete);
      return updated;
    });
    setActiveBookId((prevActive) => {
      if (prevActive === bookIdToDelete) {
        const remaining = books.filter((b) => b.id !== bookIdToDelete);
        const nextBook = remaining[0];
        if (nextBook) {
          setActiveChapterId(nextBook.chapters[0]?.id ?? null);
          return nextBook.id;
        }
        return null;
      }
      return prevActive;
    });
  }, [books]);

  // Adicionar capítulo a um livro
  const handleAddChapter = useCallback((targetBookId?: number) => {
    const bookId = targetBookId ?? activeBookId;
    if (bookId === null) return;
    setBooks((prevBooks) =>
      prevBooks.map((b) => {
        if (b.id === bookId) {
          const newChapId = b.chapters.length > 0 ? Math.max(...b.chapters.map((c) => c.id)) + 1 : 1;
          const newChapter: Chapter = {
            id: newChapId,
            title: `Capítulo ${newChapId}`,
          };
          if (b.id === activeBookId) {
            setActiveChapterId(newChapId);
          }
          return { ...b, chapters: [...b.chapters, newChapter] };
        }
        return b;
      })
    );
  }, [activeBookId]);

  const handleDeleteChapter = useCallback((id: number, targetBookId?: number) => {
    const bookId = targetBookId ?? activeBookId;
    if (bookId === null) return;
    setBooks((prevBooks) =>
      prevBooks.map((b) => {
        if (b.id === bookId) {
          if (b.chapters.length <= 1) return b;
          const remaining = b.chapters.filter((c) => c.id !== id);
          if (b.id === activeBookId && activeChapterId === id) {
            const nextActive = remaining[0]?.id ?? null;
            setActiveChapterId(nextActive);
          }
          return { ...b, chapters: remaining };
        }
        return b;
      })
    );
  }, [activeBookId, activeChapterId]);

  const handleDuplicateChapter = useCallback((id: number, targetBookId?: number) => {
    const bookId = targetBookId ?? activeBookId;
    if (bookId === null) return;
    setBooks((prevBooks) =>
      prevBooks.map((b) => {
        if (b.id === bookId) {
          const chapterToDupe = b.chapters.find((c) => c.id === id);
          if (!chapterToDupe) return b;
          const newChapId = b.chapters.length > 0 ? Math.max(...b.chapters.map((c) => c.id)) + 1 : 1;
          const newChapter: Chapter = {
            ...chapterToDupe,
            id: newChapId,
            title: `${chapterToDupe.title} (Cópia)`,
          };
          if (b.id === activeBookId) {
            setActiveChapterId(newChapId);
          }
          return { ...b, chapters: [...b.chapters, newChapter] };
        }
        return b;
      })
    );
  }, [activeBookId]);

  return (
    <SidebarContext.Provider
      value={{
        books,
        activeBookId,
        chapters,
        activeChapterId,
        bookTitle,
        activeView,
        setBooks,
        setActiveBookId,
        setChapters,
        setActiveChapterId,
        setBookTitle,
        setActiveView,
        handleAddBook,
        handleDeleteBook,
        handleAddChapter,
        handleDeleteChapter,
        handleDuplicateChapter,
        isCollapsed,
        setIsCollapsed,
        toggleSidebar,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarContext');
  }
  return context;
}
