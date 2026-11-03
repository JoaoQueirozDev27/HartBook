'use client';

import React, { useState } from 'react';
import { Icons } from '@/features/shared/ui/icons';
import { ChatMessage } from '@/types/editor';

interface EditorAiChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

export function EditorAiChat({ messages, onSendMessage }: EditorAiChatProps) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50/30 min-h-0">
      {/* Chat Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white shadow-[0_4px_10px_rgba(0,0,0,0.01)] z-10">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Icons.Sparkles className="w-5 h-5 text-indigo-600" />
          <span>Assistente IA</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Online</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-sm'
                  : 'bg-white text-slate-700 border border-slate-200 rounded-tl-sm'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Chat Input */}
      <div className="p-4 bg-white border-t border-slate-100 z-10">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Peça ideias, resumos ou melhorias..."
            className="w-full pl-4 pr-11 py-2.5 bg-slate-100 border border-transparent rounded-full text-sm outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-700 placeholder-slate-400 shadow-inner"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim()}
            className={`absolute right-1.5 p-1.5 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
              input.trim()
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
            title="Enviar mensagem"
          >
            <Icons.Send />
          </button>
        </div>
      </div>
    </div>
  );
}
