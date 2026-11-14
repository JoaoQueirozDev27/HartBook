'use client'

import { BookCard, EmptyBookCard } from '@/features/home/components/BookCard';
import { Icons } from '@/features/shared/ui/icons';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/features/shared/ui/Card';

const mockBooks = [
  {
    id: '1',
    title: 'O Guia Completo de TypeScript',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop',
    lastEdited: '2 horas atrás',
  },
  {
    id: '2',
    title: 'React Patterns Avançados',
    coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=400&fit=crop',
    lastEdited: 'Ontem',
  },
  {
    id: '3',
    title: 'Clean Architecture na Prática',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=400&fit=crop',
    lastEdited: '3 dias atrás',
  },
  {
    id: '4',
    title: 'Testes Automatizados com Vitest',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=400&fit=crop',
    lastEdited: '1 semana atrás',
  },
];

export default function InicioPage() {
  return (
    <div className="flex-1 p-8 max-w-7xl mx-auto w-full font-inter">
      <section className="mb-10">
        <h1 className="text-3xl font-bold text-slate-950 tracking-tight">Bom dia, nome!</h1>
        <p className="text-slate-500 mt-1 text-lg">Continue escrevendo seus eBooks ou comece um novo projeto.</p>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Meus livros</h2>
            <p className="text-sm text-slate-500 mt-0.5">{mockBooks.length} livros criados</p>
          </div>
          <button
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <Icons.Plus className="w-4 h-4" />
            Novo livro
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {mockBooks.map((book) => (
            <BookCard
              key={book.id}
              title={book.title}
              coverImage={book.coverImage}
              lastEdited={book.lastEdited}
              onClick={() => console.log('Open book:', book.id)}
            />
          ))}
          <EmptyBookCard onClick={() => console.log('Create new book')} />
        </div>

        {mockBooks.length === 0 && (
          <Card className="py-12 px-8 text-center">
            <CardContent>
              <Icons.BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Nenhum livro ainda</h3>
              <p className="text-slate-500 mb-6">Comece criando seu primeiro eBook hoje mesmo.</p>
              <button className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                <Icons.Plus className="w-5 h-5" />
                Criar primeiro livro
              </button>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}