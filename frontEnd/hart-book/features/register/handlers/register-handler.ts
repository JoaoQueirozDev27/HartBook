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

  // Create user via API
  const apiUrl = process.env.API_URL as string;
  console.log('API URL:', apiUrl); // Debugging line to check the API URL

  const userResponse = await fetch(`${apiUrl}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: validationResult.data.name,
      email: validationResult.data.email,
      password: validationResult.data.password,
    }),
  });

  if (!userResponse.ok) {
    const errorData = await userResponse.json().catch(() => ({}));
    return {
      success: false,
      message: errorData.message ?? 'Erro ao criar usuário. Tente novamente.',
    };
  }

  const userData = await userResponse.json();
  console.log('User created:', userData); // Debugging line to check the created user data
  const userId = userData.id ?? userData.userId;

  // TODO: Implementar criação de organização e atribuição do usuário a ela
  // Nome da organização será o primeiro nome do usuário, por exemplo, "Pedro Silva" -> "Pedro's Organization"
  // const orgResponse = await fetch(`${apiUrl}/organizations`, { ... });

  // For now, use a mock organizationId until the org creation endpoint is implemented
  const organizationId = `org_${userId}`;

  return {
    success: true,
    userId,
    organizationId,
    data: validationResult.data,
  };
}