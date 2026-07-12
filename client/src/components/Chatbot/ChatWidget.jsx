import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, Sparkles } from 'lucide-react';
import ChatMessage, { TypingIndicator } from './ChatMessage';
import { sendChatMessage } from '../../hooks/usePortfolio';

const STARTER_QUESTIONS = [
  'What is a REIT?',
  'What is an InvIT?',
  'Why should I diversify?',
  'What is an SGB?',
];

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSend = async (text) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    setMessages(prev => [...prev, { role: 'user', content: messageText }]);
    setInput('');
    setIsLoading(true);

    const response = await sendChatMessage(messageText);

    setMessages(prev => [...prev, {
      role: 'assistant',
      content: response.message,
    }]);
    setIsLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-12 h-12 rounded-xl bg-[var(--color-accent-1)] flex items-center justify-center shadow-lg shadow-[var(--color-accent-1)]/20 hover:shadow-[var(--color-accent-1)]/40 hover:scale-105 transition-all duration-200 z-50"
          aria-label="Open AI chat"
        >
          <MessageCircle size={20} className="text-white" />
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[380px] h-[540px] chat-panel flex flex-col z-50 anim-slide-right overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.05]">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[var(--color-accent-1)] flex items-center justify-center">
                <Bot size={15} className="text-white" />
              </div>
              <div>
                <h3 className="text-[13px] font-semibold text-[var(--color-text-0)]">OneVest AI</h3>
                <p className="text-[10px] text-[var(--color-mint)] flex items-center gap-1">
                  <span className="dot-live" style={{ width: 4, height: 4 }} />
                  Portfolio-aware
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-[var(--color-text-3)] hover:text-[var(--color-text-1)] transition-colors p-1 rounded-lg hover:bg-white/[0.04]"
              aria-label="Close chat"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="text-center py-6">
                <div className="w-11 h-11 rounded-xl bg-[var(--color-accent-1)]/10 flex items-center justify-center mx-auto mb-3">
                  <Sparkles size={20} className="text-[var(--color-accent-2)]" />
                </div>
                <h4 className="text-[13px] font-semibold text-[var(--color-text-0)] mb-1">Ask about investing</h4>
                <p className="text-[11px] text-[var(--color-text-3)] mb-5">Personalized to your portfolio</p>

                <div className="flex flex-wrap justify-center gap-2">
                  {STARTER_QUESTIONS.map((q) => (
                    <button key={q} onClick={() => handleSend(q)} className="chip">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <ChatMessage key={i} message={msg} />
                ))}
                {isLoading && <TypingIndicator />}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-3 border-t border-white/[0.05]">
            <div className="flex items-center gap-2 bg-white/[0.03] rounded-xl px-4 py-2.5 border border-white/[0.05] focus-within:border-[var(--color-accent-1)]/30 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about investing..."
                className="flex-1 bg-transparent text-[13px] text-[var(--color-text-0)] placeholder-[var(--color-text-3)] outline-none"
                disabled={isLoading}
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="text-[var(--color-text-3)] hover:text-[var(--color-accent-2)] disabled:opacity-20 transition-colors p-0.5"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
