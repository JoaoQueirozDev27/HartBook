'use server';

export type UpdateChapterContentResult =
  | { success: true }
  | { success: false; message: string };

export async function updateChapterContent(
  ebookId: number,
  chapterId: number,
  content: string
): Promise<UpdateChapterContentResult> {
  await new Promise((resolve) => setTimeout(resolve, 600)); // simula a latência da rede
  console.log('[Mock] Capítulo salvo:', { ebookId, chapterId, size: content.length });
  return { success: true };
}