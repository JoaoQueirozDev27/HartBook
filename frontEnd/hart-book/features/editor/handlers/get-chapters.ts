'use server';

import { z } from 'zod';
import { chapterResponseSchema, type ChapterResponse } from '@/schemas/ebook.schema';

export type GetChaptersActionResult =
  | { success: true; chapters: ChapterResponse[] }
  | { success: false; message: string };

const getApiUrl = (): string => process.env.API_URL ?? 'http://localhost:8080';

const chaptersResponseSchema = z.array(chapterResponseSchema);

export async function getChaptersByEbook(ebookId: number): Promise<GetChaptersActionResult> {
  if (!Number.isInteger(ebookId) || ebookId <= 0) {
    return { success: false, message: 'Ebook ID inválido.' };
  }

  try {
    const response = await fetch(`${getApiUrl()}/ebooks/${ebookId}/chapters`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, message: errorData.message ?? 'Erro ao buscar capítulos.' };
    }

    const validation = chaptersResponseSchema.safeParse(await response.json());
    if (!validation.success) {
      console.error('[Server] Chapters response validation failed:', validation.error);
      return { success: false, message: 'Resposta inválida do servidor.' };
    }

    const chapters = [...validation.data].sort((a, b) => a.position - b.position);
    return { success: true, chapters };
  } catch (error) {
    console.error('[Server] Get chapters error:', error);
    return { success: false, message: 'Erro ao conectar com o servidor.' };
  }
}