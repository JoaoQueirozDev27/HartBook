'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Button,
  Input,
  Icons,
} from '@/features/shared/ui';
import { useUser } from '@/features/shared/context/UserContext';
import { deleteUser } from '@/features/shared/api/delete-user';
import { updateUser } from '@/features/shared/api/update-user';
import { updateAccountSchema, type UpdateAccountFormData } from '@/schemas/user.schema';

export interface AccountSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchorRef?: React.RefObject<HTMLButtonElement | null>;
}

export function AccountSettingsDialog({ open, onOpenChange, anchorRef }: AccountSettingsDialogProps) {
  const { user, setUser, logout } = useUser();
  const [position, setPosition] = useState<{ left: number; bottom: number } | null>(null);

  const [formData, setFormData] = useState<UpdateAccountFormData>({
    name: user?.name ?? '',
    email: user?.email ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof UpdateAccountFormData, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [dangerError, setDangerError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFormData({
        name: user?.name ?? '',
        email: user?.email ?? '',
      });
      setErrors({});
      setSubmitError(null);
      setSubmitSuccess(null);
      setConfirmDelete(false);
      setDangerError(null);

      if (anchorRef?.current) {
        const rect = anchorRef.current.getBoundingClientRect();
        setPosition({
          left: rect.right + 12,
          bottom: Math.max(16, window.innerHeight - rect.bottom),
        });
      }
    }
  }, [open, user, anchorRef]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  const handleChange = (field: keyof UpdateAccountFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitSuccess) setSubmitSuccess(null);
    if (submitError) setSubmitError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    const result = updateAccountSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof UpdateAccountFormData, string>> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof UpdateAccountFormData;
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    if (!user?.id) {
      setSubmitError('Usuário não autenticado.');
      return;
    }

    setIsSaving(true);
    try {
      const response = await updateUser(user.id, result.data);
      if (!response.success || !response.user) {
        setSubmitError(response.error ?? 'Não foi possível atualizar os dados da conta.');
        return;
      }
      setUser(response.user);
      setSubmitSuccess('Dados atualizados com sucesso.');
      onOpenChange(false);
    } catch {
      setSubmitError('Ocorreu um erro ao salvar as alterações.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    onOpenChange(false);
  };

  const handleDeleteAccount = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    if (!user?.id) {
      setDangerError('Usuário não autenticado.');
      return;
    }

    setDangerError(null);
    setIsDeleting(true);
    try {
      const response = await deleteUser(user.id);
      if (!response.success) {
        setDangerError(response.error ?? 'Não foi possível excluir a conta. Tente novamente.');
        return;
      }
      logout();
      onOpenChange(false);
    } catch {
      setDangerError('Ocorreu um erro ao excluir a conta.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50"
      onClick={() => onOpenChange(false)}
      aria-hidden="true"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Configurações da Conta"
        onClick={(e) => e.stopPropagation()}
        style={
          position
            ? { left: `${position.left}px`, bottom: `${position.bottom}px` }
            : { left: '16px', bottom: '16px' }
        }
        className="fixed w-80 sm:w-96 max-h-[calc(100vh-2rem)] overflow-y-auto bg-white rounded-2xl border border-slate-200/90 shadow-2xl p-5 text-slate-900 font-inter"
      >
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Configurações da Conta
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Gerencie suas informações ou encerre sua sessão.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <Icons.X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5 pt-4">
          {/* Seção 1: Edição dos dados */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Dados da conta</h3>
            <form onSubmit={handleSave} className="space-y-3" noValidate>
              <div className="space-y-1.5">
                <Input
                  id="account-name"
                  label="Nome"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Seu nome completo"
                  disabled={isSaving || isDeleting}
                />
                {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
              </div>

              <div className="space-y-1.5">
                <Input
                  id="account-email"
                  label="E-mail"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="seu@email.com"
                  disabled={isSaving || isDeleting}
                />
                {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
              </div>

              {submitError && <p className="text-xs text-red-600">{submitError}</p>}
              {submitSuccess && <p className="text-xs text-emerald-600">{submitSuccess}</p>}

              <div className="flex justify-end pt-1">
                <Button type="submit" disabled={isSaving || isDeleting} className="text-sm">
                  {isSaving ? 'Salvando...' : 'Salvar alterações'}
                </Button>
              </div>
            </form>
          </section>

          <hr className="border-slate-200" />

          {/* Seção 2: Zona de perigo */}
          <section className="space-y-3 rounded-lg border border-red-200 bg-red-50/50 p-4">
            <div className="flex items-center gap-2">
              <Icons.AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <h3 className="text-sm font-semibold text-red-700">Zona de perigo</h3>
            </div>
            <p className="text-xs text-red-600/90">
              Ações irreversíveis ou de encerramento de sessão da sua conta.
            </p>

            {dangerError && <p className="text-xs text-red-700 font-medium">{dangerError}</p>}

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={handleLogout}
                disabled={isSaving || isDeleting}
                className="flex-1 text-sm border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                <Icons.LogOut className="w-4 h-4 mr-2" />
                Sair da conta
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleDeleteAccount}
                disabled={isSaving || isDeleting}
                className="flex-1 text-sm border-red-600 bg-red-600 text-slate-700 hover:bg-slate-100"
              >
                <Icons.Trash className="w-4 h-4 mr-2" />
                {isDeleting
                  ? 'Excluindo...'
                  : confirmDelete
                    ? 'Confirmar exclusão'
                    : 'Excluir conta'}
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
