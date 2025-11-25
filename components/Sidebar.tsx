import React from 'react';
import { ChatSession } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession
}) => {
  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-40 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0a0a0a] border-r border-neutral-900 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-neutral-900 flex items-center justify-between">
            <h2 className="text-sm font-mono font-bold text-neutral-400 tracking-wider">HISTORY</h2>
            <button 
              onClick={onClose}
              className="md:hidden text-neutral-500 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <button
              onClick={() => {
                onNewChat();
                if (window.innerWidth < 768) onClose();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-crimson-600/10 hover:bg-crimson-600/20 text-crimson-500 hover:text-crimson-400 border border-crimson-600/30 rounded transition-all font-mono text-sm group"
            >
              <svg className="w-4 h-4 group-hover:rotate-90 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              NEW_SESSION
            </button>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
            {sessions.length === 0 ? (
              <div className="p-4 text-center">
                <p className="text-xs font-mono text-neutral-700">NO_ARCHIVES_FOUND</p>
              </div>
            ) : (
              sessions.sort((a, b) => b.timestamp - a.timestamp).map((session) => (
                <div 
                  key={session.id}
                  onClick={() => {
                    onSelectSession(session.id);
                    if (window.innerWidth < 768) onClose();
                  }}
                  className={`group relative flex items-center gap-3 p-3 rounded cursor-pointer transition-colors border border-transparent
                    ${currentSessionId === session.id 
                      ? 'bg-neutral-900 border-neutral-800 text-neutral-200' 
                      : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-900/50'
                    }`}
                >
                  <svg className="w-4 h-4 min-w-[1rem]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono truncate">{session.title || 'Untitled Session'}</p>
                    <p className="text-[10px] opacity-50 truncate mt-0.5 font-mono">
                      {new Date(session.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {/* Delete Button (visible on hover or if active) */}
                  <button
                    onClick={(e) => onDeleteSession(session.id, e)}
                    className={`opacity-0 group-hover:opacity-100 p-1 hover:bg-red-900/30 hover:text-red-500 rounded transition-all
                      ${currentSessionId === session.id ? 'opacity-100' : ''}`}
                    title="Delete Session"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
          
          <div className="p-4 border-t border-neutral-900">
             <div className="text-[10px] text-neutral-600 font-mono text-center">
               V.2.5.0 // FLASH_IMAGE
             </div>
          </div>
        </div>
      </div>
    </>
  );
};