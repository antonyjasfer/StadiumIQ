'use client';

import React, { useState, KeyboardEvent } from 'react';

interface ChatInputProps {
  onSend?: (message: string) => void;
  onSubmit?: (e?: React.FormEvent) => void;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, onSubmit, value, onChange, disabled, placeholder = 'Ask about the stadium...' }: ChatInputProps) {
  const [internalText, setInternalText] = useState('');
  const MAX_CHARS = 500;

  const text = value !== undefined ? value : internalText;
  const setText = onChange || setInternalText;

  const handleSend = () => {
    if (text.trim() && !disabled) {
      if (onSend) {
        onSend(text.trim());
        setText('');
      } else if (onSubmit) {
        onSubmit();
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col w-full">
      {text.length > 400 && (
        <span className={`text-xs self-end mb-1 ${text.length >= MAX_CHARS ? 'text-red-400' : 'text-white/60'}`}>
          {text.length}/{MAX_CHARS}
        </span>
      )}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          aria-label="Type your message"
          className="flex-1 bg-[#004d8f] border border-[#004d8f]/50 rounded-full px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-[#C8A951] transition-colors disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          aria-label="Send message"
          className="bg-[#C8A951] text-[#002a4f] rounded-full p-3 disabled:opacity-40 transition-all hover:bg-[#d4b96e] focus:outline-none focus:ring-2 focus:ring-[#C8A951] focus:ring-offset-2 focus:ring-offset-[#002a4f] flex items-center justify-center shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
