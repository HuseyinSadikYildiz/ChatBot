import React, { useState } from 'react';
import { Message } from '../types';

interface MessageItemProps {
  message: Message;
}

interface CodeBlockProps {
  language: string;
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('code');

  // Check if the language is suitable for preview (HTML)
  const isPreviewable = language.toLowerCase() === 'html' || language.toLowerCase() === 'xml';

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative mt-3 mb-3 group rounded overflow-hidden border border-neutral-800 bg-[#0c0c0c]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-neutral-900/50 border-b border-neutral-800">
        <div className="flex items-center gap-3">
           <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">{language || 'CODE'}</span>
           
           {isPreviewable && (
             <div className="flex bg-neutral-950 rounded border border-neutral-800 p-0.5">
               <button
                 onClick={() => setActiveTab('code')}
                 className={`px-2 py-0.5 text-[10px] font-mono rounded-sm transition-colors ${
                   activeTab === 'code' 
                     ? 'bg-neutral-800 text-white' 
                     : 'text-neutral-500 hover:text-neutral-300'
                 }`}
               >
                 CODE
               </button>
               <button
                 onClick={() => setActiveTab('preview')}
                 className={`px-2 py-0.5 text-[10px] font-mono rounded-sm transition-colors ${
                   activeTab === 'preview' 
                     ? 'bg-crimson-900/40 text-crimson-200 border border-crimson-900/50' 
                     : 'text-neutral-500 hover:text-neutral-300'
                 }`}
               >
                 PREVIEW
               </button>
             </div>
           )}
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-neutral-500 hover:text-crimson-500 transition-colors uppercase"
        >
          {copied ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>COPIED</span>
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span>COPY</span>
            </>
          )}
        </button>
      </div>
      
      {activeTab === 'code' ? (
        <div className="p-4 overflow-x-auto custom-scrollbar">
          <pre className="text-xs sm:text-sm font-mono text-neutral-300 leading-relaxed">
            <code>{code}</code>
          </pre>
        </div>
      ) : (
        <div className="w-full h-96 bg-white">
          <iframe 
            srcDoc={code}
            className="w-full h-full border-0"
            title="Live Preview"
            sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin allow-top-navigation"
          />
        </div>
      )}
    </div>
  );
};

export const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  const handleDownloadImage = (imageUrl: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `crimson_edit_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderContent = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      const uniqueKey = `part-${index}`;

      if (part.startsWith('```') && part.endsWith('```')) {
        const match = part.match(/^```(\w+)?\s*([\s\S]*?)\s*```$/);
        
        if (match) {
          const [, language, code] = match;
          return <CodeBlock key={uniqueKey} language={language || 'text'} code={code} />;
        }
      }
      
      if (!part.trim() && parts.length > 1) return null;
      
      return (
        <p key={uniqueKey} className="whitespace-pre-wrap mb-2 last:mb-0">
          {part}
        </p>
      );
    });
  };

  // Consolidate all images (legacy single image + new array)
  const allImages: string[] = [];
  if (message.images && message.images.length > 0) {
    allImages.push(...message.images);
  } else if (message.image) {
    allImages.push(message.image);
  }

  return (
    <div className={`flex w-full ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`
          max-w-[85%] sm:max-w-[75%] p-4 rounded-none border border-l-2
          ${message.sender === 'user' 
            ? 'bg-neutral-900/50 border-neutral-800 border-l-neutral-700 text-neutral-200' 
            : 'bg-crimson-950/10 border-crimson-900/30 border-l-crimson-600 text-crimson-100'
          }
        `}
      >
        <div className="flex items-center gap-2 mb-3 opacity-50 border-b border-white/5 pb-2">
          <span className="text-[10px] font-mono uppercase tracking-widest">
            {message.sender === 'user' ? 'MESSAGE YOU' : 'MESSAGE AI'}
          </span>
          <span className="text-[10px] font-mono text-neutral-600">
            {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </span>
        </div>
        <div className="font-mono text-sm leading-relaxed overflow-hidden">
          {allImages.length > 0 && (
            <div className={`mb-4 grid gap-2 ${allImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {allImages.map((imgSrc, idx) => (
                <div key={idx} className="relative group">
                  <img 
                    src={imgSrc} 
                    alt={`Content ${idx + 1}`} 
                    className="w-full rounded border border-crimson-900/30 bg-black/40 shadow-lg cursor-pointer hover:opacity-90 transition-opacity"
                    loading="lazy"
                    onClick={() => setFullscreenImage(imgSrc)}
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadImage(imgSrc);
                    }}
                    className="absolute top-2 right-2 p-2 bg-neutral-950/80 hover:bg-crimson-600 text-neutral-400 hover:text-white rounded border border-neutral-800 hover:border-crimson-500 transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm shadow-lg z-10"
                    title="Download Image"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Fullscreen Modal */}
          {fullscreenImage && (
            <div 
              className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md cursor-zoom-out"
              onClick={() => setFullscreenImage(null)}
            >
              <div className="absolute top-4 right-4 flex gap-4 z-20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadImage(fullscreenImage);
                    }}
                    className="p-2 bg-neutral-900/50 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-full transition-colors border border-transparent hover:border-neutral-700"
                    title="Download"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                  <button 
                  className="p-2 bg-neutral-900/50 hover:bg-neutral-800 text-neutral-400 hover:text-crimson-500 rounded-full transition-colors border border-transparent hover:border-crimson-900/50"
                  onClick={() => setFullscreenImage(null)}
                  title="Close"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <img 
                src={fullscreenImage} 
                alt="Fullscreen content" 
                className="max-w-full max-h-full object-contain rounded shadow-2xl cursor-default"
                onClick={(e) => e.stopPropagation()} 
              />
            </div>
          )}
          
          {message.text && renderContent(message.text)}
        </div>
      </div>
    </div>
  );
};