'use client';

import React, { useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import LanguageSelector from '@/components/LanguageSelector';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import BottomNav from '@/components/BottomNav';
import ErrorBoundary from '@/components/ErrorBoundary';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import type { ChatMessage as ChatMessageType } from '@/types';

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial welcome message
    const welcomeText: Record<string, string> = {
      en: "Welcome to MetLife Stadium! I'm your AI assistant for FIFA World Cup 2026. Ask me anything about the stadium, directions, food, or current crowd conditions. 🏟️⚽",
      es: "¡Bienvenido al MetLife Stadium! Soy tu asistente de IA para la Copa Mundial de la FIFA 2026. Pregúntame cualquier cosa sobre el estadio, direcciones, comida o las condiciones actuales del público. 🏟️⚽",
      fr: "Bienvenue au MetLife Stadium ! Je suis votre assistant IA pour la Coupe du Monde de la FIFA 2026. Posez-moi vos questions sur le stade, l'itinéraire, la nourriture ou l'affluence actuelle. 🏟️⚽",
    };

    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: welcomeText[currentLanguage] || welcomeText['en'],
        language: currentLanguage,
        timestamp: new Date().toISOString()
      }
    ]);
  }, [currentLanguage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;

    const userMsg: ChatMessageType = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue,
      language: currentLanguage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsStreaming(true);

    const assistantMsgId = crypto.randomUUID();
    
    setMessages(prev => [
      ...prev, 
      {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        language: currentLanguage,
        timestamp: new Date().toISOString()
      }
    ]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.content, language: currentLanguage })
      });

      if (!response.ok) throw new Error('Network response was not ok');
      if (!response.body) throw new Error('No readable stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.substring(6).trim();
            if (dataStr === '[DONE]') {
              break;
            }
            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                setMessages(prev => 
                  prev.map(msg => 
                    msg.id === assistantMsgId 
                      ? { ...msg, content: msg.content + data.content } 
                      : msg
                  )
                );
              }
            } catch (e) {
              console.error('Error parsing SSE data', e);
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === assistantMsgId 
            ? { ...msg, content: 'Sorry, I encountered an error. Please try again.' } 
            : msg
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-navy-dark">
      <Header>
        <LanguageSelector value={currentLanguage} onChange={setCurrentLanguage} />
      </Header>
      
      <ErrorBoundary>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
          {messages.length === 0 ? (
            <LoadingSkeleton type="chat" />
          ) : (
            messages.map(msg => (
              <ChatMessage key={msg.id} message={msg} />
            ))
          )}
          {isStreaming && (
            <div className="flex items-center space-x-2 text-gold animate-blink">
              <span className="w-2 h-2 rounded-full bg-gold"></span>
              <span className="w-2 h-2 rounded-full bg-gold"></span>
              <span className="w-2 h-2 rounded-full bg-gold"></span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ErrorBoundary>

      <div className="fixed bottom-16 left-0 right-0 p-4 bg-navy">
        <ChatInput 
          value={inputValue} 
          onChange={setInputValue} 
          onSubmit={handleSendMessage} 
          disabled={isStreaming} 
        />
      </div>
      
      <BottomNav />
    </div>
  );
}
