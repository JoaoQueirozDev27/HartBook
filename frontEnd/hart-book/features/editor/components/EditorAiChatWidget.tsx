'use client';

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import { Icons } from '@/features/shared/ui/icons';
import { ChatMessage } from '@/types/editor';

interface EditorAiChatWidgetProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

interface MessageWithMeta extends ChatMessage {
  isStreaming?: boolean;
  timestamp: Date;
}

const INITIAL_AI_MESSAGE: MessageWithMeta = {
  id: 0,
  role: 'ai',
  text: 'Olá! Sou seu assistente de escrita HartBook. Como posso ajudar com o seu capítulo hoje?',
  timestamp: new Date(),
};

export interface EditorAiChatWidgetRef {
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export const EditorAiChatWidget = forwardRef<EditorAiChatWidgetRef, EditorAiChatWidgetProps>(
  function EditorAiChatWidget({ messages: initialMessages, onSendMessage }, ref) {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<MessageWithMeta[]>(() => {
      if (initialMessages.length > 0) {
        return initialMessages.map((m, i) => ({
          ...m,
          id: m.id || i,
          timestamp: new Date(),
        }));
      }
      return [INITIAL_AI_MESSAGE];
    });
    const [unreadCount, setUnreadCount] = useState(0);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const [isStreaming, setIsStreaming] = useState(false);
    const [streamingMessageId, setStreamingMessageId] = useState<number | null>(null);

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const userScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const lastMessageCountRef = useRef(messages.length);

    // Sync with external messages prop
    useEffect(() => {
      if (initialMessages.length > 0 && initialMessages.length !== lastMessageCountRef.current) {
        const newMessages = initialMessages.map((m, i) => ({
          ...m,
          id: m.id || Date.now() + i,
          timestamp: new Date(),
        }));
        setMessages(newMessages);
        lastMessageCountRef.current = newMessages.length;

        // Auto-scroll to bottom if user was at bottom
        if (isAtBottom && !isStreaming) {
          setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
        } else {
          setUnreadCount((prev) => prev + (newMessages.length - messages.length));
        }
      }
    }, [initialMessages, isAtBottom, isStreaming, messages.length]);

    // Focus input when panel opens
    useEffect(() => {
      if (isOpen) {
        setTimeout(() => inputRef.current?.focus(), 150);
      }
    }, [isOpen]);

    // Handle escape key to close
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && isOpen) {
          e.preventDefault();
          closeChat();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    // Expose methods to parent via ref
    useImperativeHandle(ref, () => ({
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      toggle: () => setIsOpen((prev) => !prev),
    }));

    const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
      messagesEndRef.current?.scrollIntoView({ behavior });
      setIsAtBottom(true);
      setUnreadCount(0);
    }, []);

    const handleScroll = useCallback(
      (e: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;

        if (isNearBottom) {
          setIsAtBottom(true);
          setUnreadCount(0);
        } else {
          setIsAtBottom(false);
        }

        // Clear any pending auto-scroll if user manually scrolls
        if (userScrollTimeoutRef.current) {
          clearTimeout(userScrollTimeoutRef.current);
          userScrollTimeoutRef.current = null;
        }
      },
      []
    );

    const handleSend = useCallback(() => {
      if (!input.trim() || isStreaming) return;

      const userText = input.trim();
      const userMsg: MessageWithMeta = {
        id: Date.now(),
        role: 'user',
        text: userText,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setIsStreaming(true);
      onSendMessage(userText);

      // Simulate AI streaming response
      const aiMsgId = Date.now() + 1;
      const streamingMsg: MessageWithMeta = {
        id: aiMsgId,
        role: 'ai',
        text: '',
        isStreaming: true,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, streamingMsg]);
      setStreamingMessageId(aiMsgId);

      // Simulate streaming with chunks
      const fullResponse = `Entendido! Analisando suas diretrizes para o capítulo. Aqui estão algumas recomendações estruturais para enriquecer seu texto...`;
      const chunks = fullResponse.split(' ');
      let currentText = '';
      let chunkIndex = 0;

      const streamInterval = setInterval(() => {
        if (chunkIndex < chunks.length) {
          currentText += (chunkIndex > 0 ? ' ' : '') + chunks[chunkIndex];
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMsgId ? { ...msg, text: currentText } : msg
            )
          );
          chunkIndex++;

          // Auto-scroll during streaming if at bottom
          if (isAtBottom) {
            setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'auto' }), 0);
          }
        } else {
          clearInterval(streamInterval);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMsgId ? { ...msg, isStreaming: false } : msg
            )
          );
          setIsStreaming(false);
          setStreamingMessageId(null);

          // Scroll to bottom after streaming completes if user was following
          if (isAtBottom) {
            setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
          }
        }
      }, 30);

      // Cleanup on unmount
      return () => clearInterval(streamInterval);
    }, [input, isStreaming, onSendMessage, isAtBottom]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      },
      [handleSend]
    );

    const openChat = useCallback(() => {
      setIsOpen(true);
      setUnreadCount(0);
    }, []);

    const closeChat = useCallback(() => {
      setIsOpen(false);
    }, []);

    const toggleChat = useCallback(() => {
      if (isOpen) {
        closeChat();
      } else {
        openChat();
      }
    }, [isOpen, openChat, closeChat]);

    const handleMessageClick = useCallback((messageId: number) => {
      // Could implement jump to message, copy, etc.
      console.log('Message clicked:', messageId);
    }, []);

    // Keep track of last read message for "reopen where left off"
    const lastReadMessageRef = useRef<MessageWithMeta | null>(null);
    useEffect(() => {
      if (messages.length > 0) {
        lastReadMessageRef.current = messages[messages.length - 1];
      }
    }, [messages]);

    return (
      <>
        {/* Floating Action Button */}
        <button
          type="button"
          onClick={toggleChat}
          className={`
            fixed bottom-6 right-6 z-50
            w-14 h-14 rounded-full
          text-indigo-600 bg-white
            shadow-xl hover:shadow-[0_8px_30px_rgba(99,102,241,0.4)]
            active:scale-95 transition-all duration-200
            flex items-center justify-center
            cursor-pointer
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
            ${isOpen ? 'rotate-45 bg-indigo-700' : ''}
          `}
          aria-label={isOpen ? 'Fechar assistente IA' : 'Abrir assistente IA'}
          aria-expanded={isOpen}
          aria-controls="ai-chat-panel"
        >
          <Icons.Sparkles 
            className={`w-6 h-6 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`} 
            aria-hidden="true"
          />
          {/* Notification badge */}
          {unreadCount > 0 && !isOpen && (
            <span
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-bounce-in"
              aria-live="polite"
              aria-label={`${unreadCount} mensagens não lidas`}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Chat Panel */}
        {isOpen && (
          <>
            {/* Chat Panel */}
            <div
              ref={panelRef}
              id="ai-chat-panel"
              className="fixed bottom-6 right-6 z-50 w-full max-w-md h-[500px] max-h-[calc(100vh-3rem)] bg-white rounded-2xl shadow-[0_25px_50px_rgba(0,0,0,0.15)] border border-slate-200 flex flex-col overflow-hidden animate-slide-in-right"
              role="dialog"
              aria-label="Assistente IA HartBook"
              aria-modal="false"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-white sticky top-0 z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                    <Icons.Sparkles className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">Assistente IA</h2>
                    <p className="text-xs text-emerald-600 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Online
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeChat}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                  aria-label="Fechar chat"
                >
                  <Icons.X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages Area */}
              <div
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto p-4 space-y-4"
                onScroll={handleScroll}
                role="log"
                aria-live="polite"
                aria-label="Conversa com assistente IA"
                tabIndex={0}
              >
                {messages.map((msg, index) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isLast={index === messages.length - 1}
                    onClick={() => handleMessageClick(msg.id)}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Unread indicator */}
              {!isAtBottom && unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => scrollToBottom('smooth')}
                  className="mx-4 mb-2 px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-sm font-medium self-center shadow-md hover:bg-indigo-100 transition-colors flex items-center gap-2"
                  aria-label={`Ir para as ${unreadCount} mensagens mais recentes`}
                >
                  <Icons.ChevronDown className="w-4 h-4" />
                  <span>{unreadCount} nova(s) mensagem(s)</span>
                </button>
              )}

              {/* Streaming indicator */}
              {isStreaming && (
                <div className="mx-4 mb-2 px-4 py-1.5 bg-slate-50 text-slate-500 border border-slate-200 rounded-full text-xs font-medium self-center flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: '300ms' }} />
                  </span>
                  <span>IA está respondendo...</span>
                </div>
              )}

              {/* Input Area */}
              <div className="p-4 bg-white border-t border-slate-100 sticky bottom-0 z-10">
                <div className="relative flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Peça ideias, resumos ou melhorias..."
                    className="w-full min-h-[44px] max-h-32 pl-4 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-700 placeholder-slate-400 resize-none"
                    rows={1}
                    aria-label="Mensagem para o assistente"
                    disabled={isStreaming}
                  />
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!input.trim() || isStreaming}
                    className={`absolute translate-y-1/2 bottom-[50%] right-1.5 p-2 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                      input.trim() && !isStreaming
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                    title="Enviar mensagem"
                    aria-label="Enviar mensagem"
                  >
                    <Icons.Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-400 text-center mt-2">
                  Pressione <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-mono text-[10px]">Enter</kbd> para enviar, <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-mono text-[10px]">Shift+Enter</kbd> para nova linha
                </p>
              </div>
            </div>
          </>
        )}
      </>
    );
  }
);

EditorAiChatWidget.displayName = 'EditorAiChatWidget';

// Message Bubble Component
interface MessageBubbleProps {
  message: MessageWithMeta;
  isLast: boolean;
  onClick: () => void;
}

function MessageBubble({ message, isLast, onClick }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
      onClick={onClick}
      role="article"
      aria-label={`${isUser ? 'Sua mensagem' : 'Resposta da IA'}`}
    >
      <div
        className={`
          max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm
          ${isUser
            ? 'bg-indigo-600 text-white rounded-tr-sm'
            : 'bg-white text-slate-700 border border-slate-200 rounded-tl-sm'}
          ${message.isStreaming ? 'animate-pulse-subtle' : ''}
        `}
      >
        {message.text}
        {message.isStreaming && (
          <span className="inline-block w-2 h-4 bg-current animate-blink ml-1 align-middle" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}