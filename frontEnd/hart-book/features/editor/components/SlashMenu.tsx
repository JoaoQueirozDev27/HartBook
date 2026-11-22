'use client';

import React, { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Table,
  Divide,
  Image,
  Link,
  Bold,
  Italic,
  Strikethrough,
  CheckSquare,
  Type,
} from 'lucide-react';

interface SlashCommand {
  id: string;
  label: string;
  icon: React.ReactNode;
  aliases: string[];
  action: (editor: any) => void;
  group: string;
}

interface SlashMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (command: SlashCommand) => void;
  searchQuery: string;
  editorView: any;
}

const SLASH_COMMANDS: SlashCommand[] = [
  // Headings
  {
    id: 'heading-1',
    label: 'Título 1',
    icon: <Heading1 className="w-5 h-5" />,
    aliases: ['h1', 'heading 1', 'titulo 1'],
    action: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    group: 'Títulos',
  },
  {
    id: 'heading-2',
    label: 'Título 2',
    icon: <Heading2 className="w-5 h-5" />,
    aliases: ['h2', 'heading 2', 'titulo 2'],
    action: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    group: 'Títulos',
  },
  {
    id: 'heading-3',
    label: 'Título 3',
    icon: <Heading3 className="w-5 h-5" />,
    aliases: ['h3', 'heading 3', 'titulo 3'],
    action: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    group: 'Títulos',
  },

  // Text formatting
  {
    id: 'paragraph',
    label: 'Parágrafo',
    icon: <Type className="w-5 h-5" />,
    aliases: ['p', 'paragrafo', 'texto'],
    action: (editor) => editor.chain().focus().setParagraph().run(),
    group: 'Formatação',
  },
  {
    id: 'bold',
    label: 'Negrito',
    icon: <Bold className="w-5 h-5" />,
    aliases: ['bold', 'negrito', '**'],
    action: (editor) => editor.chain().focus().toggleBold().run(),
    group: 'Formatação',
  },
  {
    id: 'italic',
    label: 'Itálico',
    icon: <Italic className="w-5 h-5" />,
    aliases: ['italic', 'italico', '*'],
    action: (editor) => editor.chain().focus().toggleItalic().run(),
    group: 'Formatação',
  },
  {
    id: 'strikethrough',
    label: 'Riscado',
    icon: <Strikethrough className="w-5 h-5" />,
    aliases: ['strike', 'riscado', '~~'],
    action: (editor) => editor.chain().focus().toggleStrike().run(),
    group: 'Formatação',
  },
  {
    id: 'code',
    label: 'Código inline',
    icon: <Code className="w-5 h-5" />,
    aliases: ['code', 'codigo', '`'],
    action: (editor) => editor.chain().focus().toggleCode().run(),
    group: 'Formatação',
  },
  {
    id: 'link',
    label: 'Link',
    icon: <Link className="w-5 h-5" />,
    aliases: ['link', 'url'],
    action: (editor) => {
      const url = prompt('Digite a URL:');
      if (url) editor.chain().focus().setLink({ href: url }).run();
    },
    group: 'Formatação',
  },

  // Blocks
  {
    id: 'bullet-list',
    label: 'Lista com marcadores',
    icon: <List className="w-5 h-5" />,
    aliases: ['ul', 'bullet', 'lista', 'marcadores', '-'],
    action: (editor) => editor.chain().focus().toggleBulletList().run(),
    group: 'Blocos',
  },
  {
    id: 'ordered-list',
    label: 'Lista numerada',
    icon: <ListOrdered className="w-5 h-5" />,
    aliases: ['ol', 'ordered', 'numerada', '1.'],
    action: (editor) => editor.chain().focus().toggleOrderedList().run(),
    group: 'Blocos',
  },
  {
    id: 'task-list',
    label: 'Lista de tarefas',
    icon: <CheckSquare className="w-5 h-5" />,
    aliases: ['task', 'tarefa', 'checkbox', '[]'],
    action: (editor) => editor.chain().focus().toggleTaskList().run(),
    group: 'Blocos',
  },
  {
    id: 'blockquote',
    label: 'Citação',
    icon: <Quote className="w-5 h-5" />,
    aliases: ['quote', 'citacao', '>'],
    action: (editor) => editor.chain().focus().toggleBlockquote().run(),
    group: 'Blocos',
  },
  {
    id: 'code-block',
    label: 'Bloco de código',
    icon: <Code className="w-5 h-5" />,
    aliases: ['codeblock', 'bloco codigo', '```'],
    action: (editor) => editor.chain().focus().toggleCodeBlock().run(),
    group: 'Blocos',
  },

  // Media
  {
    id: 'image',
    label: 'Imagem',
    icon: <Image className="w-5 h-5" />,
    aliases: ['img', 'imagem', 'image', '![]'],
    action: (editor) => {
      const url = prompt('Digite a URL da imagem:');
      if (url) editor.chain().focus().setImage({ src: url }).run();
    },
    group: 'Mídia',
  },
  {
    id: 'table',
    label: 'Tabela',
    icon: <Table className="w-5 h-5" />,
    aliases: ['table', 'tabela'],
    action: (editor) => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    group: 'Mídia',
  },

  // Dividers
  {
    id: 'horizontal-rule',
    label: 'Linha divisória',
    icon: <Divide className="w-5 h-5" />,
    aliases: ['hr', 'linha', 'divisoria', '---'],
    action: (editor) => editor.chain().focus().setHorizontalRule().run(),
    group: 'Divisores',
  },
];

export function SlashMenu({
  isOpen,
  onClose,
  onSelect,
  searchQuery,
  editorView,
}: SlashMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const itemsRef = useRef<HTMLLIElement[]>([]);

  // Filtrar comandos baseado na query
  const filteredCommands = SLASH_COMMANDS.filter((cmd) => {
    const query = searchQuery.toLowerCase().replace('/', '');
    return (
      cmd.label.toLowerCase().includes(query) ||
      cmd.aliases.some((alias) => alias.toLowerCase().includes(query))
    );
  });

  // Agrupar por categoria
  const groupedCommands = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.group]) acc[cmd.group] = [];
    acc[cmd.group].push(cmd);
    return acc;
  }, {} as Record<string, SlashCommand[]>);

  const groupOrder = ['Títulos', 'Formatação', 'Blocos', 'Mídia', 'Divisores'];
  const sortedGroups = groupOrder.filter((g) => groupedCommands[g]?.length);

  // Reset selection quando query muda
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Scroll para item selecionado
  useEffect(() => {
    if (itemsRef.current[selectedIndex]) {
      itemsRef.current[selectedIndex].scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const maxIndex = filteredCommands.length - 1;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, maxIndex));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredCommands[selectedIndex]) {
            onSelect(filteredCommands[selectedIndex]);
            onClose();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
        case 'Tab':
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % (maxIndex + 1));
          break;
      }
    },
    [filteredCommands, selectedIndex, onSelect, onClose]
  );

  if (!isOpen || filteredCommands.length === 0) return null;

  return (
    <div
      className="fixed z-50 milkdown-slash-menu"
      role="listbox"
      aria-label="Comandos slash"
      onKeyDown={handleKeyDown}
    >
      <ul
        ref={listRef}
        className="bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden min-w-[280px] max-h-96 overflow-y-auto"
      >
        {sortedGroups.map((groupName, groupIndex) => (
          <React.Fragment key={groupName}>
            {groupIndex > 0 && (
              <li className="border-t border-slate-100">
                <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {groupName}
                </div>
              </li>
            )}
            {groupedCommands[groupName].map((cmd, cmdIndex) => {
              const globalIndex = filteredCommands.indexOf(cmd);
              const isSelected = globalIndex === selectedIndex;

              return (
                <li
                  key={cmd.id}
                  ref={(el) => {
                    itemsRef.current[globalIndex] = el!;
                  }}
                  className={`px-3 py-2 cursor-pointer transition-colors flex items-center gap-3 ${
                    isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelect(cmd);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(globalIndex)}
                >
                  <span className="text-slate-600 flex-shrink-0">{cmd.icon}</span>
                  <span className="text-sm text-slate-900 font-medium">{cmd.label}</span>
                  <span className="ml-auto text-xs text-slate-400 font-mono">
                    /{cmd.aliases[0]}
                  </span>
                </li>
              );
            })}
          </React.Fragment>
        ))}
      </ul>
    </div>
  );
}