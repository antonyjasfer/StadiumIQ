'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Assistant', href: '/assistant', icon: '🗣️' },
    { name: 'Navigate', href: '/navigate', icon: '🗺️' },
    { name: 'Alerts', href: '/alerts', icon: '⚠️' },
  ];

  return (
    <nav 
      className="fixed bottom-0 w-full bg-[#002a4f] border-t border-[#004d8f] h-16 flex justify-around items-center z-50"
      role="navigation"
      aria-label="Main navigation"
    >
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center justify-center w-full h-full border-t-2 transition-colors ${
              isActive 
                ? 'border-[#C8A951] text-[#C8A951]' 
                : 'border-transparent text-white/50 hover:text-white/70'
            }`}
          >
            <span className="text-xl mb-1">{item.icon}</span>
            <span className="text-xs font-medium">{item.name}</span>
          </Link>
        );
      })}
      
      {/* Admin Link */}
      <Link
        href="/admin"
        aria-label="Admin panel"
        className={`absolute right-4 top-1/2 -translate-y-1/2 text-lg transition-colors ${
          pathname === '/admin' ? 'text-[#C8A951]' : 'text-white/50 hover:text-white/70'
        }`}
      >
        ⚙️
      </Link>
    </nav>
  );
}
