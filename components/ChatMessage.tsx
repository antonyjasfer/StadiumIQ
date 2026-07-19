'use client';

import { ChatMessage as ChatMessageType } from '@/types';

interface Props {
  message: ChatMessageType;
  isStreaming?: boolean;
}

export default function ChatMessage({ message, isStreaming }: Props) {
  const isUser = message.role === 'user';
  
  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-[#002a4f] flex items-center justify-center mr-2 flex-shrink-0 border border-[#C8A951]/30">
          ⚽
        </div>
      )}
      
      <div className={`flex flex-col max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div 
          className={`px-4 py-3 text-sm md:text-base ${
            isUser 
              ? 'bg-[#C8A951] text-[#002a4f] rounded-2xl rounded-br-sm' 
              : 'bg-[#004d8f] text-white rounded-2xl rounded-bl-sm'
          }`}
        >
          {message.content}
          {!isUser && isStreaming && (
            <span className="inline-block ml-1 animate-pulse text-[#C8A951]">▊</span>
          )}
        </div>
        <span className="text-[10px] text-white/40 mt-1">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
