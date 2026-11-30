'use server';

export type DeleteEbookResult =
  | { success: true }
  | { success: false; message: string };

const getApiUrl = (): string => process.env.API_URL ?? 'http://localhost:8080';

export async function deleteEbook(ebookId: number): Promise<DeleteEbookResult> {
  if (!Number.isInteger(ebookId) || ebookId <= 0) {
    return { success: false, message: 'Ebook ID inválido.' };
  }

  const apiUrl = getApiUrl();

  try {
    const response = await fetch(`${apiUrl}/ebooks/${ebookId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      return {
        success: false,
        message: errorText || `Erro ao deletar eBook (${response.status}).`,
      };
    }

    return { success: true };
  } catch (error) {
    console.error('[Server] Erro ao deletar eBook:', error);
    return { success: false, message: 'Erro de conexão ao deletar eBook.' };
  }
}
