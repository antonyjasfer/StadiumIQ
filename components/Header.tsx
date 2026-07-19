'use client';

import React from 'react';

interface HeaderProps {
  children?: React.ReactNode;
  title?: string;
  currentLanguage?: string;
  onLanguageChange?: (lang: string) => void;
}

export default function Header({ children, title }: HeaderProps) {
  return (
    <header className="bg-[#002a4f] px-4 py-3 flex justify-between items-center sticky top-0 z-50 shadow-lg border-b border-[#004d8f]/50">
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-[#C8A951] font-bold text-xl tracking-tight">StadiumIQ</span>
          <span className="text-xl">⚽</span>
          {title && (
            <span className="text-white/60 text-sm font-medium ml-2">/ {title}</span>
          )}
        </div>
        <span className="text-white/50 text-[10px] uppercase tracking-widest">FIFA World Cup 2026</span>
      </div>
      <div className="flex items-center gap-3">
        {children}
      </div>
    </header>
  );
}
