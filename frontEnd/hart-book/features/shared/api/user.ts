'use server'

import { updateAccountSchema, type UpdateAccountFormData } from '@/schemas/user.schema';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

const getApiUrl = (): string => {
  // Client-side env var must be NEXT_PUBLIC_*
  return process.env.API_URL ?? 'http://localhost:8080';
};

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!userId) return null;

  try {
    const apiUrl = getApiUrl();
    const response = await fetch(`${apiUrl}/users/${userId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('[API] Failed to fetch user:', response.status, response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      id: String(data.id),
      name: data.name,
      email: data.email,
    };
  } catch (error) {
    console.error('[API] Error fetching user - backend may not be running:', error);
    return null;
  }
}

export async function updateUserProfile(
  userId: string,
  payload: UpdateAccountFormData
): Promise<UserProfile | null> {
  if (!userId) return null;

  const parsed = updateAccountSchema.safeParse(payload);
  if (!parsed.success) {
    console.error('[API] Invalid user update payload:', parsed.error.flatten());
    return null;
  }

  try {
    const apiUrl = getApiUrl();
    const response = await fetch(`${apiUrl}/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('[API] Failed to update user:', response.status, response.statusText);
      return null;
    }

    const data = await response.json();
    return {
      id: String(data.id ?? userId),
      name: data.name ?? parsed.data.name,
      email: data.email ?? parsed.data.email,
    };
  } catch (error) {
    console.error('[API] Error updating user - backend may not be running:', error);
    return null;
  }
}

export async function deleteUserAccount(userId: string): Promise<boolean> {
  if (!userId) return false;

  try {
    const apiUrl = getApiUrl();
    const response = await fetch(`${apiUrl}/users/${userId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('[API] Failed to delete user:', response.status, response.statusText);
      return false;
    }

    return true;
  } catch (error) {
    console.error('[API] Error deleting user - backend may not be running:', error);
    return false;
  }
}