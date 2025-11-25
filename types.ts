export interface Message {
  id: string;
  text: string;
  image?: string; // Legacy support
  images?: string[]; // Support for multiple images
  sender: 'user' | 'system';
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  timestamp: number;
}

export enum AppStatus {
  IDLE = 'IDLE',
  SENDING = 'SENDING',
  ERROR = 'ERROR'
}

export interface ImageState {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}