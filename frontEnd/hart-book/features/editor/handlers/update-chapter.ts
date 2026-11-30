'use server';

import { updateChapterApiSchema, type UpdateChapterApiRequest } from '@/schemas/ebook.schema';

export type UpdateChapterResult =
  | { success: true }
  | { success: false; message: string };

const getApiUrl = (): string => process.env.API_URL ?? 'http://localhost:8080';

export async function updateChapter(
  ebookId: number,
  _chapterId: number,
  payload: UpdateChapterApiRequest
): Promise<UpdateChapterResult> {
  if (!Number.isInteger(ebookId) || ebookId <= 0) {
    return { success: false, message: 'Ebook ID inválido.' };
  }

  const parsed = updateChapterApiSchema.safeParse(payload);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' };
  }

  const apiUrl = getApiUrl();

  try {
    const response = await fetch(`${apiUrl}/ebooks/${ebookId}/chapters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: parsed.data.title,
        content: parsed.data.content,
        position: parsed.data.position,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      return {
        success: false,
        message: errorText || `Erro ao salvar capítulo (${response.status}).`,
      };
    }

    return { success: true };
  } catch (error) {
    console.error('[Server] Erro ao salvar capítulo:', error);
    return { success: false, message: 'Erro de conexão ao salvar capítulo.' };
  }
}