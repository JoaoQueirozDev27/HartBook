import type { CreateEbookFormData } from '@/schemas/ebook.schema';

export type EbookMetadata = CreateEbookFormData;

export interface Chapter {
  id: number;
  title: string;
  content?: string;
  position?: number | undefined;
}

export interface EbookProperties {
  tema: string;
  publico: string;
  linguagem: string;
  regras: string;
  cores: string;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'ai';
  text: string;
}

export interface EbookWorkspace {
  id: string;
  name: string;
  plan: string;
  avatarLetter: string;
}
