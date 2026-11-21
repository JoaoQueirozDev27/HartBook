import { z } from 'zod';

export const createEbookSchema = z.object({
  title: z.string().trim().min(1, 'O nome da obra é obrigatório').max(120, 'O título não pode ultrapassar 120 caracteres'),
  tema: z.string().trim().min(1, 'O tema é obrigatório'),
  publico: z.string().trim().min(1, 'O público-alvo é obrigatório'),
  linguagem: z.string().trim().min(1, 'A linguagem utilizada é obrigatória'),
});

export type CreateEbookFormData = z.infer<typeof createEbookSchema>;
