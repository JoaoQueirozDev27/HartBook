'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
  Icons,
} from '@/features/shared/ui';
import { useSidebar } from '@/features/editor/context/SidebarContext';
import { createEbookSchema, CreateEbookFormData } from '@/schemas/ebook.schema';
import { routes } from '@/lib/routes';

export interface CreateEbookDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (bookId: number) => void;
}

const INITIAL_FORM: CreateEbookFormData = {
  title: '',
  theme: '',
  customTheme: '',
  targetAudience: '',
  languageType: '',
  rules: '',
  observations: '',
};

export function CreateEbookDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateEbookDialogProps) {
  const router = useRouter();
  const { handleAddBook } = useSidebar();

  const [formData, setFormData] = React.useState<CreateEbookFormData>(INITIAL_FORM);
  const [errors, setErrors] = React.useState<Partial<Record<keyof CreateEbookFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleChange = (field: keyof CreateEbookFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setFormData(INITIAL_FORM);
    setErrors({});
    onOpenChange(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = createEbookSchema.safeParse(formData);

    
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof CreateEbookFormData, string>> = {};
      
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof CreateEbookFormData;
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }
    
    console.log(result.data);

    setIsSubmitting(true);
    try {
      const newBookId = handleAddBook(result.data);
      handleClose();
      if (onSuccess) {
        onSuccess(newBookId);
      } else {
        router.push(routes.editor(newBookId, 1));
      }
    } catch (err) {
      console.error('Erro ao criar ebook:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent onClose={handleClose}>
        <DialogHeader>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Icons.Book className="w-4 h-4" />
            </div>
            <DialogTitle>Criar Novo eBook</DialogTitle>
          </div>
          <DialogDescription>
            Defina os metadados iniciais da sua obra. Eles guiarão a sugestão de capítulos e o assistente de escrita.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 font-inter">
          <Input
            label="Nome da Obra"
            placeholder="Ex: O Guia Definitivo de Arquitetura de Software"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            error={errors.title}
            autoFocus
          />

          <Input
            label="Tema"
            placeholder="Ex: Engenharia de Software & Microsserviços"
            value={formData.customTheme}
            onChange={(e) => handleChange('customTheme', e.target.value)}
            error={errors.customTheme}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Público-alvo"
              placeholder="Ex: Desenvolvedores Sêniores"
              value={formData.targetAudience}
              onChange={(e) => handleChange('targetAudience', e.target.value)}
              error={errors.targetAudience}
            />

            <Input
              label="Linguagem Utilizada"
              placeholder="Ex: Técnica e Didática"
              value={formData.languageType}
              onChange={(e) => handleChange('languageType', e.target.value)}
              error={errors.languageType}
            />
          </div>


          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
            >
              Criar eBook
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
