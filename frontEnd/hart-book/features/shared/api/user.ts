'use server'

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

const getApiUrl = (): string => {
  // Client-side env var must be NEXT_PUBLIC_*
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';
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