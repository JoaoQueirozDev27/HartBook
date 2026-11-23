'use client';

import { useCallback } from "react";
import { Chapter } from "@/types/editor";
import { useSidebar } from "../context/SidebarContext";

export default function TitleElement({ text }: { text: string }) {
    const { activeChapterId, setChapters, } = useSidebar();


    //TODO: Alterar o título do capítulo no banco de dados ao alterar o título no editor
    const handleChapterTitleChange = useCallback((newTitle: string) => {
        
        if (!newTitle.trim()) return;

        setChapters((prev: Chapter[]) =>
            prev.map((chap: Chapter) => (chap.id === activeChapterId ? { ...chap, title: newTitle } : chap))
        );

    }, [activeChapterId, setChapters]);
    
    return (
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
            {text}
        </h1>
    );
}