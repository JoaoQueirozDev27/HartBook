'use client';

import { useState, useActionState } from 'react';
import { Icons } from '../shared/ui/icons';
import { Input, Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Label } from '../shared/ui';
import { loginSchema, type LoginFormData } from './login-schema';
import { loginUser, type LoginActionResult } from './handlers/login-handler';

export default function LoginElement() {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [actionState, actionDispatch, isPending] = useActionState(loginUser, { success: false, message: '' } as LoginActionResult);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error when user types
    if (errors[name as keyof LoginFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const result = loginSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<LoginFormData> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as keyof LoginFormData] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    // Use Server Action via useActionState
    const formDataToSubmit = new FormData();
    formDataToSubmit.append('email', formData.email);
    formDataToSubmit.append('password', formData.password);
    
    await actionDispatch(formDataToSubmit);

    if (actionState.success) {
      console.log('Login successful:', actionState.user);
      window.location.href = '/editor';
    } else {
      setSubmitError(actionState.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12 selection:bg-indigo-100">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Icons.Book className="w-6 h-6 text-white" />
          </div>
          <CardTitle className="text-2xl">Bem-vindo ao HartBook</CardTitle>
          <CardDescription>Entre na sua conta para continuar</CardDescription>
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

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              id="email"
              name="email"
              type="email"
              label="Email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              autoComplete="email"
              autoFocus
              disabled={isPending}
            />

            <Input
              id="password"
              name="password"
              type="password"
              label="Senha"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="current-password"
              disabled={isPending}
            />

            {/* <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0"
                />
                <span className="text-sm text-slate-600">Lembrar-me</span>
              </Label>
              <a href="#" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
                Esqueceu a senha?
              </a>
            </div> */}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isPending}
              disabled={isPending}
            >
              Acessar
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col items-center gap-3">
          <p className="text-sm text-slate-500">
            Não tem uma conta?{' '}
            <a href="/register" className="font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
              Cadastre-se
            </a>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}