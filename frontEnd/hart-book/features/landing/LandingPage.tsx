import Link from 'next/link';
import { Icons } from '@/features/shared/ui/icons';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-indigo-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-sm">
              H
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">HartBook</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#funcionalidades" className="hover:text-slate-900 transition-colors">
              Funcionalidades
            </a>
            <a href="#templates" className="hover:text-slate-900 transition-colors">
              Templates
            </a>
            <a href="#formatos" className="hover:text-slate-900 transition-colors">
              Formatos
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-700 hover:text-slate-950 px-3 py-1.5 rounded-md transition-colors"
            >
              Entrar
            </Link>
            <Link
              href="/editor"
              className="text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
            >
              <span>Acessar Workspace</span>
              <Icons.ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="pt-24 pb-20 px-6 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
            <Icons.Sparkles className="w-3.5 h-3.5" />
            <span>A nova era na publicação digital</span>
          </div>

          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.15] mb-6">
            Crie, diagrame e publique seus eBooks{' '}
            <span className="text-indigo-600">sem distrações.</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Uma interface de escrita fluida e minimalista inspirada no Notion. Escreva em blocos,
            aplique diagramações profissionais e exporte para PDF, EPUB e MOBI num piscar de olhos.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/editor"
              className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Experimentar Editor</span>
              <Icons.ChevronRight className="w-4 h-4" />
            </Link>
            <a
              href="#funcionalidades"
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold rounded-xl transition-all flex items-center justify-center cursor-pointer"
            >
              Ver Demonstração
            </a>
          </div>
        </section>

        {/* Features Grid */}
        <section id="funcionalidades" className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-xl mx-auto mb-16">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">
                Feito para autores e criadores
              </h2>
              <p className="text-3xl font-bold text-slate-900 tracking-tight">
                Tudo o que você precisa para dar vida à sua obra
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Icons.FileText className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-lg text-slate-900 mb-2">Editor Rich Text & Markdown</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Comandos rápidos com barra invertida (/), atalhos de teclado e foco total nas palavras, sem painéis poluídos.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <Icons.Book className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-lg text-slate-900 mb-2">Conversão Automática</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Exporte instantaneamente seu manuscrito em PDF pronto para impressão, EPUB ou MOBI (Kindle).
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                    <Icons.Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-lg text-slate-900 mb-2">Assistente IA & Diagramação</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Geração dinâmica de sumário (H1/H2/H3), templates por nicho e assistência contextual com IA integrada.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-6 text-center text-xs text-slate-400">
        <p>&copy; {new Date().getFullYear()} HartBook. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
