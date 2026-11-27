'use server';

import { registerSchema, type RegisterFormData } from '../schemas/register-schema';

export type RegisterActionResult =
  | { success: true; userId: string; organizationId: string; data: RegisterFormData }
  | { success: false; message: string };

export async function registerUser(
  prevState: RegisterActionResult,
  formData: FormData
): Promise<RegisterActionResult> {
  // #regionExtract form data
  const rawData = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  };
  // #endregion

  // #region Validate using Zod schema
  const validationResult = registerSchema.safeParse(rawData);

  if (!validationResult.success) {
    // Return first validation error message for simplicity
    const firstError = validationResult.error.issues[0]?.message ?? 'Dados inválidos';
    return {
      success: false,
      message: firstError,
    };
  }

  // #endregion

  //ALÉM DE CRIAR A CONTA, DEVEMOS CRIAR A ORGANIZACAO E ATRIBUIR O USUARIO A ELA

  // TODO: Implementar chamada real para API de backend do usuário
  // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(validationResult.data),
  // });

  // TODO: Implementar criação de organização e atribuição do usuário a ela
  // Nome da organização será o primeiro nome do usuário, por exemplo, "Pedro Silva" -> "Pedro's Organization"

  // Simulate successful registration for now
  console.log('Registration successful:', validationResult.data);

  // Simulated IDs - in production these would come from the backend
  // const userId = response.userId;
  // const organizationId = response.organizationId;
  
  // Save to localStorage for persistence (commented out for now)
  // if (typeof window !== 'undefined') {
  //   localStorage.setItem('userId', userId);
  //   localStorage.setItem('organizationId', organizationId);
  // }

  const mockUserId = `user_${Date.now()}`;
  const mockOrganizationId = `org_${Date.now()}`;

  return {
    success: true,
    userId: mockUserId,
    organizationId: mockOrganizationId,
    data: validationResult.data,
  };
}