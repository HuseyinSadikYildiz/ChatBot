import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { PromptInput } from './components/PromptInput';
import { Sidebar } from './components/Sidebar';
import { MessageItem } from './components/MessageItem';
import { sendMessageToGemini } from './services/geminiService';
import { Message, AppStatus, ChatSession, ImageState } from './types';

const STORAGE_KEY = 'crimson_chat_sessions';
const CURRENT_SESSION_KEY = 'crimson_current_session_id';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load from localStorage on init
  useEffect(() => {
    const storedSessions = localStorage.getItem(STORAGE_KEY);
    const storedCurrentId = localStorage.getItem(CURRENT_SESSION_KEY);
    
    if (storedSessions) {
      const parsedSessions: ChatSession[] = JSON.parse(storedSessions);
      setSessions(parsedSessions);
      
      if (storedCurrentId && parsedSessions.some(s => s.id === storedCurrentId)) {
        setCurrentSessionId(storedCurrentId);
      } else if (parsedSessions.length > 0) {
        // Sort by newest and pick first
        const sorted = [...parsedSessions].sort((a, b) => b.timestamp - a.timestamp);
        setCurrentSessionId(sorted[0].id);
      } else {
        createNewSession();
      }
    } else {
      createNewSession();
    }
  }, []);

  // Save to localStorage whenever sessions change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }
  }, [sessions]);

  // Save current session ID
  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem(CURRENT_SESSION_KEY, currentSessionId);
    }
  }, [currentSessionId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [sessions, currentSessionId, status]);

  const getCurrentMessages = (): Message[] => {
    const session = sessions.find(s => s.id === currentSessionId);
    return session ? session.messages : [];
  };

  const createNewSession = () => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: 'New Session',
      messages: [],
      timestamp: Date.now(),
    };
    
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newId);
    return newId;
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedSessions = sessions.filter(s => s.id !== id);
    setSessions(updatedSessions);
    
    if (updatedSessions.length === 0) {
      createNewSession();
    } else if (currentSessionId === id) {
      setCurrentSessionId(updatedSessions[0].id);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions));
  };

  const handleSendMessage = async (text: string, images?: ImageState[]) => {
    let activeId = currentSessionId;
    
    // Safety check: if no session exists, create one
    if (!activeId || !sessions.find(s => s.id === activeId)) {
      activeId = createNewSession();
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      text,
      images: images ? images.map(i => i.previewUrl) : undefined,
      sender: 'user',
      timestamp: Date.now(),
    };

    // Update state with user message
    setSessions(prev => prev.map(session => {
      if (session.id === activeId) {
        // If this is the first message, update the title
        let newTitle = session.title;
        if (session.messages.length === 0) {
           if (text) {
             newTitle = text.length > 30 ? text.substring(0, 30) + '...' : text;
           } else if (images && images.length > 0) {
             newTitle = "Image Upload";
           }
        }

        return {
          ...session,
          title: newTitle,
          messages: [...session.messages, userMsg],
          timestamp: Date.now()
        };
      }
      return session;
    }));

    setStatus(AppStatus.SENDING);

    try {
      const { text: responseText, image: responseImage } = await sendMessageToGemini(text, images);
      
      const systemMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        // Generated image (single for now) goes into the image field (legacy) or images array
        // Storing in legacy field for now as Gemini generates one image typically, but let's be consistent.
        // We'll put it in images array for future proofing, or just use 'image' prop if it's singular.
        // Let's use 'images' array for consistency.
        images: responseImage ? [responseImage] : undefined,
        sender: 'system',
        timestamp: Date.now(),
      };
      
      setSessions(prev => prev.map(session => {
        if (session.id === activeId) {
          return {
            ...session,
            messages: [...session.messages, systemMsg]
          };
        }
        return session;
      }));
      
      setStatus(AppStatus.IDLE);
    } catch (e: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `ERROR: ${e.message}`,
        sender: 'system',
        timestamp: Date.now(),
      };
      
      setSessions(prev => prev.map(session => {
        if (session.id === activeId) {
          return {
            ...session,
            messages: [...session.messages, errorMsg]
          };
        }
        return session;
      }));
      
      setStatus(AppStatus.ERROR);
    }
  };

  const currentMessages = getCurrentMessages();

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-200 font-sans selection:bg-crimson-900 selection:text-white flex flex-col">
      <Sidebar 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={(id) => setCurrentSessionId(id)}
        onNewChat={createNewSession}
        onDeleteSession={deleteSession}
      />

      <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <main 
        className={`flex-1 flex flex-col relative transition-all duration-300 ${isSidebarOpen ? 'md:ml-72' : ''}`}
      >
        <div className="container mx-auto px-4 max-w-3xl flex-1 flex flex-col">
          {/* Chat Area */}
          <div className="flex-1 py-8 space-y-6 overflow-y-auto mb-4 min-h-[50vh]">
            {currentMessages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-30 select-none pointer-events-none mt-20">
                <div className="w-24 h-24 border border-dashed border-crimson-900 rounded-full flex items-center justify-center mb-4">
                  <div className="w-2 h-2 bg-crimson-600 rounded-full animate-ping"></div>
                </div>
                <p className="font-mono text-sm tracking-widest text-crimson-800">SYSTEM_READY</p>
                <p className="font-mono text-xs text-neutral-700 mt-2">WAITING_FOR_TRANSMISSION</p>
              </div>
            )}
            
            {currentMessages.map((msg) => (
              <MessageItem key={msg.id} message={msg} />
            ))}

            {/* Loading Indicator */}
            {status === AppStatus.SENDING && (
               <div className="flex w-full justify-start animate-pulse">
                  <div className="max-w-[85%] sm:max-w-[75%] p-4 rounded-none border border-l-2 bg-crimson-950/5 border-crimson-900/20 border-l-crimson-600/40 text-crimson-100">
                    <div className="flex items-center gap-2 mb-3 opacity-40 border-b border-white/5 pb-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest">MESSAGE AI</span>
                      <span className="text-[10px] font-mono text-neutral-600">PROCESSING</span>
                    </div>
                    <div className="font-mono text-sm leading-relaxed flex items-center gap-3 text-crimson-500/80">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-crimson-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-crimson-500"></span>
                      </span>
                      <span className="tracking-widest text-xs">ANALYZING_DATA_STREAM...</span>
                    </div>
                  </div>
               </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="sticky bottom-0 bg-[#050505] py-6 border-t border-neutral-900/50">
            <PromptInput 
              onSubmit={handleSendMessage} 
              isLoading={status === AppStatus.SENDING} 
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;