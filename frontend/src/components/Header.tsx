'use client';

import React from 'react';
import { Menu, FileText } from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  title?: string;
  showMenu?: boolean;
  avatarUrl?: string;
  doctorMode?: boolean;
}

export default function Header({
  title = "HealthGraph AI",
  showMenu = true,
  avatarUrl = "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120",
  doctorMode = false
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        {showMenu && (
          <button 
            type="button"
            aria-label="Open navigation menu"
            className="p-1.5 -ml-1 text-slate-700 hover:text-brand-800 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}
        <Link href="/" className="font-bold text-xl tracking-tight text-brand-800 hover:opacity-90 transition-opacity">
          {title}
        </Link>
      </div>

      <div className="flex items-center gap-2">
        {doctorMode ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-800 border border-brand-200">
              Clinical View
            </span>
            <div className="w-8 h-8 rounded-full bg-brand-800 text-white flex items-center justify-center font-semibold text-xs shadow-inner">
              Dr
            </div>
          </div>
        ) : (
          <Link href="/profile" className="relative group">
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-brand-700/20 group-hover:border-brand-700 transition-colors shadow-sm bg-slate-100">
              <img
                src={avatarUrl}
                alt="Patient Profile"
                className="w-full h-full object-cover"
              />
            </div>
          </Link>
        )}
      </div>
    </header>
  );
}
