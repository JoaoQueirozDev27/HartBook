'use client';

import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SlashMenu } from './SlashMenu';

// Tipagem local para EditorView
type EditorView = {
  dom: HTMLElement;
  state: {
    selection: {
      from: number;
      empty: boolean;
    };
    doc: {
      textBetween: (from: number, to: number) => string;
    };
  };
  coordsAtPos: (pos: number) => { left: number; top: number; bottom: number } | null;
  focus: () => void;
};

interface SlashProviderProps {
  editorView: EditorView | null;
  isEnabled: boolean;
  onSelectCommand: (command: any) => void;
}

export function SlashProviderComponent({
  editorView,
  isEnabled,
  onSelectCommand,
}: SlashProviderProps) {
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const menuRootRef = useRef<ReturnType<typeof createRoot> | null>(null);
  const keydownHandlerRef = useRef<(e: KeyboardEvent) => void>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [menuQuery, setMenuQuery] = useState('/');
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const isMountedRef = useRef(false);

  // Renderiza o menu React no container
  const renderMenu = () => {
    if (!menuContainerRef.current || !menuRootRef.current) return;
    
    menuRootRef.current.render(
      <SlashMenu
        isOpen={showMenu}
        onClose={() => {
          setShowMenu(false);
          setMenuQuery('/');
          editorView?.focus();
        }}
        onSelect={(command) => {
          onSelectCommand(command);
          setShowMenu(false);
          setMenuQuery('/');
          editorView?.focus();
        }}
        searchQuery={menuQuery}
        editorView={editorView as any}
      />
    );
  };

  // Atualiza posição do menu baseado no cursor
  const updateMenuPosition = () => {
    if (!editorView || !showMenu) return;
    
    try {
      const { state } = editorView;
      const { selection } = state;
      const coords = editorView.coordsAtPos(selection.from);
      
      if (coords) {
        setMenuPosition({ 
          x: coords.left, 
          y: coords.bottom + 8 
        });
      }
    } catch {
      const rect = editorView.dom.getBoundingClientRect();
      setMenuPosition({ 
        x: rect.left, 
        y: rect.bottom + 8 
      });
    }
  };

  // Handler de teclado
  useEffect(() => {
    if (!editorView || !isEnabled) {
      if (keydownHandlerRef.current && editorView) {
        editorView.dom.removeEventListener('keydown', keydownHandlerRef.current);
        keydownHandlerRef.current = null;
      }
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const { state } = editorView;
      const { selection } = state;
      const { empty, from } = selection;
      
      // Detecta '/' para abrir menu
      if (event.key === '/' && !showMenu) {
        if (empty) {
          const textBefore = state.doc.textBetween(Math.max(0, from - 1), from);
          if (textBefore === '' || textBefore === ' ' || textBefore === '\n') {
            event.preventDefault();
            
            // Cria container se não existe
            if (!menuContainerRef.current) {
              const container = document.createElement('div');
              container.className = 'milkdown-slash-menu-container';
              container.style.pointerEvents = 'none';
              document.body.appendChild(container);
              menuContainerRef.current = container;
              
              const root = createRoot(container);
              menuRootRef.current = root;
            }
            
            // Mostra menu
            setShowMenu(true);
            setMenuQuery('/');
            updateMenuPosition();
            renderMenu();
            return;
          }
        }
      }
      
      // Se menu está aberto, processa navegação
      if (showMenu) {
        switch (event.key) {
          case 'Escape':
            event.preventDefault();
            setShowMenu(false);
            setMenuQuery('/');
            editorView.focus();
            return;
          case 'Backspace':
            setTimeout(() => {
              if (editorView) {
                const { state } = editorView;
                const { selection } = state;
                const { empty, from } = selection;
                if (empty) {
                  const textBefore = state.doc.textBetween(Math.max(0, from - 1), from);
                  if (textBefore !== '/') {
                    setShowMenu(false);
                    setMenuQuery('/');
                  }
                }
              }
            }, 0);
            return;
          default:
            if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
              setMenuQuery(prev => prev + event.key);
            }
            return;
        }
      }
    };

    keydownHandlerRef.current = handleKeyDown;
    editorView.dom.addEventListener('keydown', handleKeyDown);
    
    return () => {
      if (keydownHandlerRef.current && editorView) {
        editorView.dom.removeEventListener('keydown', keydownHandlerRef.current);
        keydownHandlerRef.current = null;
      }
    };
  }, [editorView, isEnabled, showMenu]);

  // Atualiza posição quando cursor muda (polling)
  useEffect(() => {
    if (!editorView || !showMenu) return;
    
    const interval = setInterval(() => {
      updateMenuPosition();
      renderMenu();
    }, 50);
    
    return () => clearInterval(interval);
  }, [editorView, showMenu, menuPosition]);

  // Cleanup ao desmontar
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (menuContainerRef.current) {
        menuRootRef.current?.unmount();
        menuContainerRef.current.remove();
        menuContainerRef.current = null;
        menuRootRef.current = null;
      }
    };
  }, []);

  // Atualiza estilo do container - SEMPRE executa, não retorna cedo
  useEffect(() => {
    if (menuContainerRef.current) {
      menuContainerRef.current.style.position = 'fixed';
      menuContainerRef.current.style.left = `${menuPosition.x}px`;
      menuContainerRef.current.style.top = `${menuPosition.y}px`;
      menuContainerRef.current.style.zIndex = '50';
      menuContainerRef.current.style.pointerEvents = showMenu ? 'auto' : 'none';
      menuContainerRef.current.style.display = showMenu ? 'block' : 'none';
    }
  }, [menuPosition, showMenu]);

  // Renderiza o menu se container existe
  useEffect(() => {
    if (menuContainerRef.current && menuRootRef.current) {
      renderMenu();
    }
  }, [showMenu, menuQuery, menuPosition]);

  return null;
}