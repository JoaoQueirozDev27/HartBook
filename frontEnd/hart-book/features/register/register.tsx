'use client';

import { useActionState } from 'react';
import { useEffect } from 'react';
import { Icons } from '../shared/ui/icons';
import { Input, Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Label } from '../shared/ui';
import { registerUser, type RegisterActionResult } from './handlers/register-handler';

export default function RegisterElement() {
  const [state, formAction, isPending] = useActionState(registerUser, {
    success: false,
    message: '',
  } as RegisterActionResult);

  const submitError = !state.success && state.message ? state.message : null;
  const isSubmitting = isPending;

  // Handle successful registration - redirect after state update
  useEffect(() => {
    console.log('[Client] State changed:', { success: state.success, message: 'message' in state ? state.message : undefined });
    
    if (state.success) {
      // Save IDs to localStorage (commented out for now)
      // localStorage.setItem('userId', state.userId);
      // localStorage.setItem('organizationId', state.organizationId);
      
      console.log('[Client] Registration successful:', {
        userId: state.userId,
        organizationId: state.organizationId,
        data: state.data,
      });
      
      // Redirect to editor or dashboard
      // window.location.href = '/editor';
    }
  }, [state]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12 selection:bg-indigo-100">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Icons.Book className="w-6 h-6 text-white" />
          </div>
          <CardTitle className="text-2xl">Criar conta no HartBook</CardTitle>
          <CardDescription>Preencha seus dados para começar</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {submitError && (
            <div
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"
              role="alert"
            >
              <Icons.MessageSquare className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form action={formAction} className="space-y-5" noValidate>
            <Input
              id="name"
              name="name"
              type="text"
              label="Nome"
              placeholder="Seu nome completo"
              autoComplete="name"
              autoFocus
              disabled={isSubmitting}
            />

            <Input
              id="email"
              name="email"
              type="email"
              label="Email"
              placeholder="seu@email.com"
              autoComplete="email"
              disabled={isSubmitting}
            />

            <Input
              id="password"
              name="password"
              type="password"
              label="Senha"
              placeholder="••••••••"
              autoComplete="new-password"
              disabled={isSubmitting}
            />

            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              label="Confirmar senha"
              placeholder="••••••••"
              autoComplete="new-password"
              disabled={isSubmitting}
            />

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              Criar conta
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col items-center gap-3">
          <p className="text-sm text-slate-500">
            Já tem uma conta?{' '}
            <a href="/login" className="font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
              Entrar
            </a>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}