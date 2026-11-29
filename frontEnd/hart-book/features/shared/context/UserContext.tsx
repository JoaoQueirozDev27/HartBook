'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchUserProfile, type UserProfile } from '../api/user';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize user from localStorage on mount
  useEffect(() => {
    const initUser = async () => {
      const userId = localStorage.getItem('userId');
      if (userId) {
        const profile = await fetchUserProfile(userId);
        setUser(profile);
      }
      setIsLoading(false);
    };

    initUser();
  }, []);

  const logout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('organizationId');
    setUser(null);
    window.location.href = '/'; // redireciona para a landing page
  };

  return (
    <UserContext.Provider value={{ user, isLoading, setUser, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}