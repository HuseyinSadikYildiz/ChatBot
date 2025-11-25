import React, { useRef } from 'react';
import { ImageState } from '../types';

interface ImageUploadProps {
  onImageSelected: (state: ImageState) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert to Base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Extract base64 data and mime type
      const base64 = result.split(',')[1];
      const mimeType = file.type;

      onImageSelected({
        file,
        previewUrl: result,
        base64,
        mimeType,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64 = result.split(',')[1];
          onImageSelected({
            file,
            previewUrl: result,
            base64,
            mimeType: file.type,
          });
        };
        reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      className="w-full h-64 md:h-96 border border-dashed border-neutral-800 rounded-lg flex flex-col items-center justify-center bg-neutral-900/50 hover:bg-neutral-900 transition-all cursor-pointer group relative overflow-hidden"
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="absolute inset-0 bg-crimson-900/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      
      <div className="flex flex-col items-center z-10 space-y-4">
        <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-neutral-700 group-hover:border-crimson-600/50">
          <svg className="w-8 h-8 text-neutral-400 group-hover:text-crimson-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-neutral-300 font-mono text-sm mb-1">
            <span className="text-crimson-500 font-bold">CLICK TO UPLOAD</span> OR DRAG IMAGE
          </p>
          <p className="text-neutral-600 text-xs font-mono">SUPPORTS PNG, JPG, WEBP</p>
        </div>
      </div>
      <input 
        type="file" 
        ref={inputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
    </div>
  );
};