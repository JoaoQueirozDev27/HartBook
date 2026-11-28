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

const getApiUrl = (): string => {
  // Server-side env var (not NEXT_PUBLIC_*)
  return process.env.API_URL ?? 'http://localhost:8080';
};

// Valores padrão que serão enviados (não customizáveis pelo usuário por enquanto)
const DEFAULT_COLOR_SCHEME = [
  { name: 'black', hex: '#000000' },
];

const DEFAULT_THEME = 'OTHER';

export async function createEbook(
  prevState: CreateEbookActionResult,
  formData: FormData,
  userId: string,
  organizationId: string
): Promise<CreateEbookActionResult> {
  const apiUrl = getApiUrl();

  // Extract form data
  const rawData = {
    title: formData.get('title') as string,
    theme: formData.get('theme') as string,
    customTheme: formData.get('customTheme') as string | null,
    targetAudience: formData.get('targetAudience') as string,
    languageType: formData.get('languageType') as string,
    rules: formData.get('rules') as string | null,
    observations: formData.get('observations') as string | null,
  };

  // Validate form data using Zod schema
  const validationResult = createEbookSchema.safeParse(rawData);

  if (!validationResult.success) {
    const firstError = validationResult.error.issues[0]?.message ?? 'Dados inválidos';
    return {
      success: false,
      message: firstError,
    };
  }

  // Validate IDs
  const orgId = Number(organizationId);
  const uId = Number(userId);
  
  if (!Number.isInteger(orgId) || orgId <= 0) {
    return {
      success: false,
      message: 'Organization ID inválido.',
    };
  }

  if (!Number.isInteger(uId) || uId <= 0) {
    return {
      success: false,
      message: 'User ID inválido.',
    };
  }

  // Build API request with defaults
  const apiRequest: CreateEbookApiRequest = {
    organizationId: orgId,
    title: validationResult.data.title,
    theme: validationResult.data.theme || DEFAULT_THEME,
    customTheme: validationResult.data.customTheme || null,
    colorScheme: DEFAULT_COLOR_SCHEME,
    rules: validationResult.data.rules || null,
    targetAudience: validationResult.data.targetAudience,
    languageType: validationResult.data.languageType,
    observations: validationResult.data.observations || null,
  };

  // Validate API request schema
  const apiValidation = createEbookApiSchema.safeParse(apiRequest);
  if (!apiValidation.success) {
    console.error('[Server] API request validation failed:', apiValidation.error);
    return {
      success: false,
      message: 'Erro interno ao preparar requisição.',
    };
  }

  // Create ebook via API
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

    const ebookData = await response.json();

    // Validate response
    const responseValidation = ebookResponseSchema.safeParse(ebookData);
    if (!responseValidation.success) {
      console.error('[Server] Response validation failed:', responseValidation.error);
      return {
        success: false,
        message: 'Resposta inválida do servidor.',
      };
    }

    return {
      success: true,
      ebook: responseValidation.data,
    };
  } catch (error) {
    console.error('[Server] Create ebook error:', error);
    return {
      success: false,
      message: 'Erro ao conectar com o servidor. Tente novamente.',
    };
  }
}