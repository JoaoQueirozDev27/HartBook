'use server';

import { updateChapterApiSchema, type UpdateChapterApiRequest } from '@/schemas/ebook.schema';

export type UpdateChapterResult =
  | { success: true }
  | { success: false; message: string };

export async function updateChapter(
  ebookId: number,
  chapterId: number,
  payload: UpdateChapterApiRequest
): Promise<UpdateChapterResult> {
  const parsed = updateChapterApiSchema.safeParse(payload);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' };
  }

  // MOCK: trocar por fetch(`${API_URL}/ebooks/${ebookId}/chapters/${chapterId}`, { method: 'PUT', ... })
  await new Promise((resolve) => setTimeout(resolve, 600));
  console.log('[Mock] Capítulo salvo:', {
    ebookId,
    chapterId,
    title: parsed.data.title,
    size: parsed.data.content.length,
  });
  return { success: true };
}