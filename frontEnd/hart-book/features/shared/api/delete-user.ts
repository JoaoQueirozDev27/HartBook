'use server';

export interface DeleteUserResult {
  success: boolean;
  error?: string;
}

const getApiUrl = (): string => {
  return process.env.API_URL ?? 'http://localhost:8080';
};

export async function deleteUser(userId: string): Promise<DeleteUserResult> {
  if (!userId) {
    return { success: false, error: 'ID do usuário não informado.' };
  }

  try {
    const apiUrl = getApiUrl();
    const numericId = Number(userId);
    const response = await fetch(`${apiUrl}/users`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: Number.isNaN(numericId) ? userId : numericId }),
      cache: 'no-store',
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Erro ao excluir usuário (${response.status}).`,
      };
    }

    return { success: true };
  } catch (error) {
    console.error('[API] Error deleting user:', error);
    return {
      success: false,
      error: 'Não foi possível conectar ao servidor.',
    };
  }
}
