'use server';

import {
  createEbookSchema,
  createEbookApiSchema,
  ebookResponseSchema,
  type CreateEbookFormData,
  type CreateEbookApiRequest,
  type EbookResponse,
} from '@/schemas/ebook.schema';

export type CreateEbookActionResult =
  | { success: true; ebook: EbookResponse }
  | { success: false; message: string };

const getApiUrl = (): string => process.env.API_URL ?? 'http://localhost:8080';

const DEFAULT_COLOR_SCHEME = [{ name: 'black', hex: '#000000' }];
const DEFAULT_THEME = 'OTHER';

export async function createEbook(
  data: CreateEbookFormData,
  userId: string,
  organizationId: string
): Promise<CreateEbookActionResult> {
  const apiUrl = getApiUrl();

  // Revalida no servidor (nunca confie só na validação do client)
  const validationResult = createEbookSchema.safeParse(data);
  if (!validationResult.success) {
    return {
      success: false,
      message: validationResult.error.issues[0]?.message ?? 'Dados inválidos',
    };
  }

  const orgId = Number(organizationId);
  const uId = Number(userId);

  if (!Number.isInteger(orgId) || orgId <= 0) {
    return { success: false, message: 'Organization ID inválido.' };
  }
  if (!Number.isInteger(uId) || uId <= 0) {
    return { success: false, message: 'User ID inválido.' };
  }

  const apiRequest: CreateEbookApiRequest = {
    organizationId: orgId,
    title: validationResult.data.title,
    theme: DEFAULT_THEME,
    customTheme: validationResult.data.customTheme || null,
    colorScheme: DEFAULT_COLOR_SCHEME,
    rules: validationResult.data.rules || null,
    targetAudience: validationResult.data.targetAudience,
    languageType: validationResult.data.languageType,
    observations: validationResult.data.observations || null,
  };

  const apiValidation = createEbookApiSchema.safeParse(apiRequest);
  if (!apiValidation.success) {
    console.error('[Server] API request validation failed:', apiValidation.error);
    return { success: false, message: 'Erro interno ao preparar requisição.' };
  }

  try {
    const response = await fetch(`${apiUrl}/ebooks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(apiValidation.data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        message: errorData.message ?? 'Erro ao criar ebook. Tente novamente.',
      };
    }

    const responseValidation = ebookResponseSchema.safeParse(await response.json());
    if (!responseValidation.success) {
      console.error('[Server] Response validation failed:', responseValidation.error);
      return { success: false, message: 'Resposta inválida do servidor.' };
    }

    //TODO: FALTA IMPLEMENTAÇÃO -> Colocar a lógica do primeiro capítulo e da primeira página do ebook aqui.

    return { success: true, ebook: responseValidation.data };
  } catch (error) {
    console.error('[Server] Create ebook error:', error);
    return { success: false, message: 'Erro ao conectar com o servidor. Tente novamente.' };
  }
}