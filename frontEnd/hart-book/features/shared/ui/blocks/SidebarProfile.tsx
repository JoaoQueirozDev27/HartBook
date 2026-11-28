'use client';

import { Icons } from '../icons';
import { useUser } from '@/features/shared/context/UserContext';

export function SidebarProfile() {
  const { user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="flex items-center justify-between p-1.5 rounded-xl">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-7 h-7 rounded-full bg-slate-200 animate-pulse shrink-0" />
          <div className="flex flex-col min-w-0">
            <div className="h-3 w-24 bg-slate-200 animate-pulse rounded" />
            <div className="h-2.5 w-20 bg-slate-200 animate-pulse rounded mt-1" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-200/50 transition-colors cursor-pointer">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white font-semibold text-xs flex items-center justify-center shrink-0 shadow-xs">
            ?
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-slate-800 truncate leading-tight">
              Usuário
            </span>
            <span className="text-xs text-slate-400 truncate">Não autenticado</span>
          </div>
        </div>
        <Icons.Settings className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </div>
    );
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-200/50 transition-colors cursor-pointer">
      <div className="flex items-center gap-2 overflow-hidden">
        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white font-semibold text-xs flex items-center justify-center shrink-0 shadow-xs">
          {initials}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-semibold text-slate-800 truncate leading-tight">
            {user.name}
          </span>
          <span className="text-xs text-slate-400 truncate">{user.email}</span>
        </div>
      </div>
      <Icons.Settings className="w-3.5 h-3.5 text-slate-400 shrink-0" />
    </div>
  );
}