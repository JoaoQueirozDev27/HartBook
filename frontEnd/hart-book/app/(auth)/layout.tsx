'use client';

import { usePathname } from 'next/navigation';
import { useEffect, Suspense } from 'react';
import { SidebarProvider } from '@/features/editor/context/SidebarContext';
import { useSidebar } from '@/features/editor/context/SidebarContext';
import { EditorSidebar } from '@/features/shared/ui';
import { UserProvider } from '@/features/shared/context/UserContext';

function AuthLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { setActiveView, setActiveBookId, setActiveChapterId } = useSidebar();

  // Verifica se o usuário está logado, caso contrário redireciona para a página de login
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('userId') !== null;
    if (!isLoggedIn && pathname !== '/login') {
      window.location.href = '/login';
    }
  }, [pathname]);

  // Sincroniza a view ativa com a rota atual
  useEffect(() => {
    if (pathname === '/inicio') {
      setActiveView('home');
      setActiveBookId(null);
      setActiveChapterId(null);
    } else if (pathname.startsWith('/editor')) {
      setActiveView('books');
    }
  }, [pathname, setActiveView, setActiveBookId, setActiveChapterId]);

  const showSidebar = pathname.startsWith('/editor') || pathname === '/inicio';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-y-hidden">
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Esquerda - aparece no editor e no início */}
        {showSidebar && <EditorSidebar />}
        
        {/* Conteúdo Principal */}
        <main className={`flex-1 overflow-y-auto max-h-dvh ${showSidebar ? 'min-w-0' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <SidebarProvider>
        <Suspense fallback={null}>
          <AuthLayoutContent>
            {children}
          </AuthLayoutContent>
        </Suspense>
      </SidebarProvider>
    </UserProvider>
  );
}