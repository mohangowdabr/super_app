import { Bot, User } from 'lucide-react';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''} mb-3`}>
      <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${
        isUser
          ? 'bg-gradient-to-br from-[var(--color-accent-1)] to-[var(--color-accent-2)]'
          : 'bg-[var(--color-surface-4)]'
      }`}>
        {isUser ? <User size={12} className="text-white" /> : <Bot size={12} className="text-[var(--color-accent-2)]" />}
      </div>

      <div className={`max-w-[82%] text-[13px] leading-relaxed ${
        isUser ? 'chat-user' : 'chat-bot'
      }`}>
        {message.content}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex gap-2.5 mb-3">
      <div className="w-6 h-6 rounded-md bg-[var(--color-surface-4)] flex items-center justify-center flex-shrink-0 mt-0.5">
        <Bot size={12} className="text-[var(--color-accent-2)]" />
      </div>
      <div className="chat-bot flex items-center gap-1.5 px-4">
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
    </div>
  );
}
