'use client';

interface TitleElementProps {
  text: string;
  onTitleChange: (title: string) => void;
}

export default function TitleElement({ text, onTitleChange }: TitleElementProps) {
  return (
    <h1
      className="text-4xl font-extrabold text-slate-900 mb-8 outline-none focus:ring-0 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-300 empty:before:pointer-events-none"
      contentEditable
      suppressContentEditableWarning
      data-placeholder="Título do Capítulo..."
      onBlur={(e) => {
        const next = (e.currentTarget.textContent ?? '').trim();
        if (!next) {
          e.currentTarget.textContent = text; // restaura o título anterior se ficar vazio
          return;
        }
        onTitleChange(next);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    >
      {text}
    </h1>
  );
}