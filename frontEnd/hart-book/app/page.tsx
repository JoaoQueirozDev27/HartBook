import { Suspense } from 'react';
import { LandingPage } from '@/features/landing/LandingPage';

export const metadata = {
  title: 'HartBook — Crie e Publique eBooks com Experiência Notion',
  description: 'Plataforma minimalista para escrita, diagramação e exportação de eBooks.',
};

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LandingPage />
    </Suspense>
  );
}
