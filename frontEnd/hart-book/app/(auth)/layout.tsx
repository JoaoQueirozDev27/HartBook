'use client';

import { usePathname } from 'next/navigation';
import { SidebarProvider } from '@/features/editor/context/SidebarContext';
import { EditorSidebar } from '@/features/editor/components/EditorSidebar';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // TODO: Descomentar quando implementar autenticação real
  // useEffect(() => {
  //   const isAuthenticated = typeof window !== 'undefined' && 
  //     (localStorage.getItem('auth_token') || document.cookie.includes('auth_token='));
  // 
  //   if (!isAuthenticated) {
  //     router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
  //   }
  // }, [pathname, router]);
  // 
  // if (typeof window !== 'undefined') {
  //   const isAuthenticated = localStorage.getItem('auth_token') || document.cookie.includes('auth_token=');
  //   if (!isAuthenticated) {
  //     return null;
  //   }
  // }

  const isEditor = pathname === '/editor';

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Esquerda - só aparece no editor */}
          <EditorSidebar />
          
          {/* Conteúdo Principal */}
          <main className={`flex-1 ${isEditor ? 'min-w-0' : ''}`}>
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}