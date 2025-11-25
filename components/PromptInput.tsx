import React, { useState, useRef } from 'react';
import { ImageState } from '../types';

interface PromptInputProps {
  onSubmit: (text: string, images?: ImageState[]) => void;
  isLoading: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ onSubmit, isLoading }) => {
  const [text, setText] = useState('');
  const [selectedImages, setSelectedImages] = useState<ImageState[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files: File[] = Array.from(e.target.files);
      const newImages: ImageState[] = [];

      for (const file of files) {
        try {
          const result = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });

          const base64 = result.split(',')[1];
          newImages.push({
            file,
            previewUrl: result,
            base64,
            mimeType: file.type,
          });
        } catch (error) {
          console.error("Error reading file:", file.name, error);
        }
      }

      setSelectedImages((prev) => [...prev, ...newImages]);
      
      // Reset input so same file can be selected again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((text.trim() || selectedImages.length > 0) && !isLoading) {
      onSubmit(text, selectedImages.length > 0 ? selectedImages : undefined);
      setText('');
      setSelectedImages([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      {selectedImages.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {selectedImages.map((img, index) => (
            <div key={index} className="relative w-fit group">
              <div className="absolute -inset-1 bg-crimson-900/30 rounded blur-sm"></div>
              <div className="relative">
                <img 
                  src={img.previewUrl} 
                  alt={`Preview ${index + 1}`} 
                  className="h-32 w-auto rounded border border-crimson-900/50 object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute -top-2 -right-2 bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-700 rounded-full p-1 shadow-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-crimson-900 to-neutral-800 rounded-none blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={selectedImages.length > 0 ? "Resimler hakkında konuşun veya düzenleme isteyin..." : "Mesajınızı buraya yazın... (Enter ile gönder)"}
          disabled={isLoading}
          rows={3}
          className="relative w-full bg-neutral-950/90 text-neutral-200 border border-neutral-800 p-4 focus:outline-none focus:border-crimson-700 placeholder-neutral-700 font-mono transition-all resize-none text-lg pr-12"
        />
      </div>
      
      <div className="flex gap-3">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="px-4 py-4 bg-neutral-900 border border-neutral-800 hover:border-crimson-700 hover:bg-neutral-800 text-neutral-400 hover:text-crimson-500 transition-all duration-300"
          title="Resim Ekle"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>

        <button
          type="submit"
          disabled={isLoading || (!text.trim() && selectedImages.length === 0)}
          className={`relative flex-1 py-4 px-6 font-mono font-bold tracking-widest transition-all duration-300 uppercase
            ${isLoading || (!text.trim() && selectedImages.length === 0)
              ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed border border-neutral-800' 
              : 'bg-crimson-600 text-white hover:bg-crimson-700 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)] border border-crimson-500'
            }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-white rounded-full animate-bounce delay-100"></span>
              <span className="w-2 h-2 bg-white rounded-full animate-bounce delay-200"></span>
            </span>
          ) : (
            "GÖNDER"
          )}
        </button>
      </div>
    </form>
  );
};