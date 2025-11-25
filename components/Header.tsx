import React from 'react';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  return (
    <header className="flex items-center justify-between py-6 px-4 md:px-8 border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className="text-neutral-400 hover:text-white transition-colors p-1"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-crimson-600 rounded-full animate-pulse shadow-[0_0_10px_#dc2626]"></div>
          <h1 className="text-xl font-mono font-bold tracking-tighter text-neutral-100">
            CRIMSON<span className="text-crimson-600">EDIT</span>
          </h1>
        </div>
      </div>
      <div className="text-xs font-mono text-neutral-500 hidden sm:block">
        POWERED BY GEMINI 2.5 FLASH IMAGE
      </div>
    </header>
  );
};