'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, FileText, Bot, User } from 'lucide-react';
import clsx from 'clsx';

export default function BottomNav() {
  const pathname = usePathname();

  // Hide bottom nav on doctor clinical view
  if (pathname.startsWith('/clinical/')) {
    return null;
  }

  const tabs = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Records', href: '/records', icon: FileText },
    { name: 'Ask AI', href: '/chat', icon: Bot },
    { name: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200/80 px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_12px_rgba(0,0,0,0.04)] max-w-lg mx-auto md:max-w-xl">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.href || (tab.href !== '/' && pathname.startsWith(tab.href));

        return (
          <Link
            key={tab.name}
            href={tab.href}
            className={clsx(
              "flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 min-w-[64px]",
              isActive
                ? "text-brand-800 font-semibold"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            <div
              className={clsx(
                "p-1 rounded-xl transition-all",
                isActive ? "bg-brand-800 text-white shadow-sm" : ""
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[11px] mt-0.5 tracking-tight">{tab.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
