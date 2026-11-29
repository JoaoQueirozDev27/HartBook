'use server';

import { updateAccountSchema, type UpdateAccountFormData } from '@/schemas/user.schema';
import type { UserProfile } from './user';

export interface UpdateUserResult {
  success: boolean;
  user?: UserProfile;
  error?: string;
}

const getApiUrl = (): string => {
  return process.env.API_URL ?? 'http://localhost:8080';
};

export async function updateUser(
  userId: string,
  payload: UpdateAccountFormData
): Promise<UpdateUserResult> {
  if (!userId) {
    return { success: false, error: 'ID do usuário não informado.' };
  }

  const parsed = updateAccountSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Dados inválidos.',
    };
  }

  try {
    const apiUrl = getApiUrl();
    const response = await fetch(`${apiUrl}/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: parsed.data.name,
        email: parsed.data.email,
      }),
      cache: 'no-store',
    });

    console.log('[API] Update user response status:', response.status);

    if (response.status !== 204) {
      return {
        success: false,
        error: `Erro ao atualizar usuário (${response.status}).`,
      };
    }

    const data = await response.json().catch(() => null);
    return {
      success: true,
      user: {
        id: String(data?.id ?? userId),
        name: data?.name ?? parsed.data.name,
        email: data?.email ?? parsed.data.email,
      },
    };
  } catch (error) {
    console.error('[API] Error updating user:', error);
    return {
      success: false,
      error: 'Não foi possível conectar ao servidor.',
    };
  }
}
