'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Chapter } from '@/types/editor';

interface SidebarContextType {
  chapters: Chapter[];
  activeChapterId: number;
  bookTitle: string;
  setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
  setActiveChapterId: React.Dispatch<React.SetStateAction<number>>;
  setBookTitle: React.Dispatch<React.SetStateAction<string>>;
  handleAddChapter: () => void;
}

const SidebarContext = createContext<SidebarContextType | null>(null);

interface SidebarProviderProps {
  children: ReactNode;
  initialChapters?: Chapter[];
}

export function SidebarProvider({ children, initialChapters = [] }: SidebarProviderProps) {
  const [chapters, setChapters] = useState<Chapter[]>(initialChapters.length > 0 ? initialChapters : [
    { id: 1, title: 'Introdução à Arquitetura' },
    { id: 2, title: 'Padrões de Projeto' },
    { id: 3, title: 'Microsserviços' },
  ]);
  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const [bookTitle, setBookTitle] = useState('O Guia Definitivo de Arquitetura de Software');

  const handleAddChapter = useCallback(() => {
    const newId = chapters.length > 0 ? Math.max(...chapters.map((c) => c.id)) + 1 : 1;
    const newChapter: Chapter = {
      id: newId,
      title: `Capítulo ${newId}`,
    };
    setChapters((prev) => [...prev, newChapter]);
    setActiveChapterId(newId);
  }, [chapters.length]);

  return (
    <SidebarContext.Provider
      value={{
        chapters,
        activeChapterId,
        bookTitle,
        setChapters,
        setActiveChapterId,
        setBookTitle,
        handleAddChapter,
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