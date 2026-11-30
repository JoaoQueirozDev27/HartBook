'use server';

import {
    createEbookSchema,
    createEbookApiSchema,
    ebookResponseSchema,
    createChapterApiSchema,
    chapterResponseSchema,
    type CreateEbookFormData,
    type CreateEbookApiRequest,
    type CreateChapterApiRequest,
    type EbookResponse,
    type ChapterResponse,
} from '@/schemas/ebook.schema';

export type CreateEbookActionResult =
    | { success: true; ebook: EbookResponse; chapter: ChapterResponse }
    | { success: false; message: string };

const getApiUrl = (): string => process.env.API_URL ?? 'http://localhost:8080';

const DEFAULT_COLOR_SCHEME = [{ name: 'black', hex: '#000000' }];
const DEFAULT_THEME = 'OTHER';
const DEFAULT_FIRST_CHAPTER_TITLE = 'Capítulo 1: Introdução';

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

    console.log('[Server] Creating ebook with data:', validationResult.data);
    console.log('[Server] User ID:', uId, 'Organization ID:', orgId);

    const apiRequest: CreateEbookApiRequest = {
        organizationId: orgId,
        title: validationResult.data.title,
        theme: DEFAULT_THEME,
        customTheme: validationResult.data.customTheme || '',
        colorScheme: DEFAULT_COLOR_SCHEME,
        rules: validationResult.data.rules || '',
        targetAudience: validationResult.data.targetAudience,
        languageType: validationResult.data.languageType,
        observations: validationResult.data.observations || '',
    };

    console.log('[Server] Prepared API request:', apiRequest);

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

        const chapterRequest: CreateChapterApiRequest = {
            title: DEFAULT_FIRST_CHAPTER_TITLE,
            content: 'Substitua este texto por o conteúdo do primeiro capítulo.',
            position: 1,
        };

        
        const chapterValidation = createChapterApiSchema.safeParse(chapterRequest);
        if (!chapterValidation.success) {
            console.error('[Server] Chapter request validation failed:', chapterValidation.error);
            return { success: false, message: 'Erro interno ao preparar primeiro capítulo.' };
        }
        
        console.log('[Server] Creating first chapter with data:', chapterRequest);
        const chapterResponse = await fetch(`${apiUrl}/ebooks/${responseValidation.data.id}/chapters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(chapterValidation.data),
        });

        if (!chapterResponse.ok) {
            const errorData = await chapterResponse.json().catch(() => ({}));
            return {
                success: false,
                message: errorData.message ?? 'Ebook criado, mas erro ao criar o primeiro capítulo.',
            };
        }

        const chapterResponseValidation = chapterResponseSchema.safeParse(await chapterResponse.json());
        if (!chapterResponseValidation.success) {
            console.error('[Server] Chapter response validation failed:', chapterResponseValidation.error);
            return { success: false, message: 'Resposta inválida do servidor ao criar capítulo.' };
        }

        return {
            success: true,
            ebook: responseValidation.data,
            chapter: chapterResponseValidation.data,
        };
    } catch (error) {
        console.error('[Server] Create ebook error:', error);
        return { success: false, message: 'Erro ao conectar com o servidor. Tente novamente.' };
    }
}