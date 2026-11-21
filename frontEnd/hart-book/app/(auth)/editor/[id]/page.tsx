import { Suspense } from 'react';
import { EbookEditor } from '@/features/editor';

export const metadata = {
  title: 'Editor | HartBook',
  description: 'Ambiente de criação e escrita de eBooks sem distrações',
};

function EditorSkeleton() {
  return (
    <div className="flex h-screen w-full bg-slate-100 animate-pulse">
      <div className="w-64 bg-slate-200 border-r border-slate-300" />
      <div className="flex-1 flex flex-col">
        <div className="h-14 bg-slate-200 border-b border-slate-300" />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-[794px] h-[1000px] bg-white rounded shadow-sm" />
        </div>
      </div>
      <div className="w-80 bg-white border-l border-slate-200" />
    </div>
  );
}

interface EditorBookPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditorBookPage({ params }: EditorBookPageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EbookEditor bookId={id} />
    </Suspense>
  );
}
