<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# HartBook — Guia de Desenvolvimento & Diretrizes para Agentes de IA

Este documento define a arquitetura, convenções de código, padrões de pastas e regras operacionais para qualquer agente de IA ou desenvolvedor atuando neste repositório.

---

## 1. Visão Geral do Projeto

O **HartBook** é uma plataforma focada em facilitar a criação, diagramação e exportação de eBooks. Sua proposta é oferecer uma experiência de escrita fluida e produtiva através de uma interface minimalista e sem distrações, fortemente inspirada no **Notion** (clean, baseada em blocos/seções e rica em atalhos de formatação).

### Funcionalidades Centrais (Core Features)
* **Editor Rich Text & Markdown:** Ambiente de escrita sem distrações com atalhos de formatação rápida (estilo Notion/slash commands).
* **Conversão Automática de Formatos:** Exportação nativa e instantânea para os formatos padrão de mercado (**PDF**, **EPUB** e **MOBI**) a partir de um único documento base.
* **Gerador de Sumário Dinâmico:** Atualização automática de índices, hierarquia e numeração de páginas com base na estrutura de títulos (H1, H2, H3).
* **Templates de Diagramação Pré-prontos:** Modelos visuais otimizados para nichos específicos (ex.: receitas, técnico, ficção), aplicando estilos de fonte, margens e espaçamento em apenas um clique.
* **Integração de Design & Mídias:** Conexão com ferramentas externas e bancos de imagens livres (Unsplash, Pixabay) para importação e inserção rápida de capas e ilustrações.

---

## 2. Escopo do Repositório

* **Exclusivamente Front-End:** Este repositório contém apenas a aplicação cliente.
* O Back-End (banco de dados, autenticação, microsserviços de conversão pesada) reside em um repositório separado e será consumido via API HTTP.

---

## 3. Stack Tecnológica

* **Framework:** Next.js (App Router)
* **Linguagem:** TypeScript (Strict Mode)
* **Biblioteca Base:** React 19
* **Estilização:** Tailwind CSS v4
* **Design System / Componentes UI:** Shadcn/UI
* **Validação de Schemas:** Zod (obrigatório para validação de dados trafegados)
* **Gerenciamento de Estado:** Apenas estado nativo do React (`useState`, `useReducer`, `useContext` e Custom Hooks dedicados). Não adicionar bibliotecas externas de estado sem autorização.

---

## 4. Estrutura de Pastas e Arquitetura

O projeto adota uma arquitetura baseada em **Features** com separação estrita de responsabilidades:

```text
hart-book/
├── app/                  # Roteamento estrito do Next.js (App Router)
│   ├── layout.tsx        # Layouts de raiz e de grupos de rotas
│   ├── page.tsx          # Apenas monta/orquestra os componentes da Feature
│   ├── loading.tsx       # Fallbacks de carregamento da rota
│   └── error.tsx         # Tratamento de erro da rota
├── features/             # Módulos e domínios da aplicação
│   ├── editor/           # Componentes e lógicas do editor de texto
│   ├── templates/        # Lógicas e seletores de diagramação pré-pronta
│   ├── export/           # Componentes e telas de conversão/exportação
│   └── shared/           # Componentes, utilitários e UI reaproveitáveis entre features
│       └── ui/           # Componentes base do Shadcn/UI (Button, Dialog, Input, etc.)
├── schemas/              # Schemas de validação Zod (contratos de API, formulários e payloads)
├── types/                # Tipagens TypeScript (interfaces e tipos inferidos via z.infer)
├── public/               # Ativos estáticos (fontes, ícones, imagens)
└── AGENTS.md             # Este arquivo de diretrizes
```

### Regras de Organização:
1. **Pasta `app/` é apenas para roteamento:** Nunca declare regras de negócio complexas, estados locais pesados ou componentes de página gigantes diretamente dentro de `app/`. As páginas (`page.tsx`) devem atuar apenas como conectores/orquestradores importando a respectiva feature de `features/`.
2. **Pasta `features/`:** Cada domínio funcional isolado deve ter seu próprio diretório contendo seus subcomponentes, hooks locais e lógica específica.
3. **Pasta `features/shared/`:** Componentes visuais globais, componentes do **Shadcn/UI** e elementos compartilhados por mais de uma feature devem residir aqui.
4. **Pasta `schemas/`:** Toda e qualquer requisição que envia dados para o banco ou recebe dados da API externa **deve** ter um schema Zod correspondente para validação e garantia de integridade.
5. **Pasta `types/`:** Tipagens que não são diretamente inferidas por schemas do Zod ou tipos globais do domínio.

---

## 5. Padrões de Código e Renderização

### Server Components vs Client Components
* **Server Components por padrão:** Todos os componentes do Next.js devem ser Server Components, exceto quando a interatividade do cliente for estritamente necessária.
* **Uso consciente de `'use client'`:** O editor de texto, seletores de template interativos e controles em tempo real exigem `'use client'`. Isole a diretiva `'use client'` nas folhas mais baixas da árvore de componentes (leaf components) para não desnecessariamente transformar páginas inteiras em Client Components.
* **Uso de `Suspense`:** Sempre que houver carregamento assíncrono de dados ou componentes dinâmicos, envolva-os com `<Suspense fallback={<SkeletonOuLoading />} />` nativo do React/Next.js, mantendo a interface limpa, estável e livre de layout shifts.

### TypeScript & Validação
* Tipagem estrita: É **proibido** o uso de `any`. Utilize `unknown` com asserção do Zod ou tipos explícitos.
* Contratos com o Backend: Sempre utilize `schema.parse()` ou `schema.safeParse()` com schemas do Zod antes de enviar dados ao backend ou ao receber payloads externos.

---

## 6. Diretrizes de Tipografia e Design System

### Famílias de Fontes Utilizadas
As fontes são carregadas de forma otimizada via `next/font/google` no `app/layout.tsx` e registradas no tema do Tailwind (`app/globals.css`):

1. **`Inter` (`font-inter`):**
   * **Aplicação Principal:** Interface do usuário (UI), barras laterais (`EditorSidebar`), navegações, menus, listas de livros e botões de comando.
   * **Motivo:** Altíssima legibilidade e densidade de informação em telas de diferentes resoluções, alinhando com a experiência de ferramentas como Linear, Notion e Figma.
2. **`Geist Sans` (`font-sans`):**
   * **Aplicação Principal:** Tipografia padrão da aplicação e de páginas institucionais/gerais.
3. **`Geist Mono` (`font-mono`):**
   * **Aplicação Principal:** Trechos de código, atalhos de teclado e informações puramente técnicas ou numéricas tabulares.

### Regra Estrita para Tamanhos de Fonte (Sem Valores Arbitrários)
É **estritamente proibido** o uso de classes de tamanho arbitrário de texto (como `text-[13px]`, `text-[11px]`, `text-[10px]`, `text-[9px]`, etc.). Todos os elementos tipográficos devem utilizar **exclusivamente a escala padrão de tokens do Tailwind CSS**:

* **`text-xs` (0.75rem / 12px):** Badges, tags de status, contadores, atalhos de teclado (`⌘K`), legendas e textos de suporte ou metadados de rodapé.
* **`text-sm` (0.875rem / 14px):** Corpo de texto padrão da UI, títulos de livros e capítulos em listas/sidebars, botões e labels de formulário.
* **`text-base` (1rem / 16px):** Corpo padrão de leitura e parágrafos principais.
* **`text-lg` (1.125rem / 18px):** Subtítulos e seções intermediárias.
* **`text-xl` a `text-4xl`:** Títulos de capítulos, headers do documento e capas.

---

## 7. Regras Rígidas para Agentes de IA (Golden Rules)

Quando estiver trabalhando neste repositório, o agente deve seguir obrigatoriamente as seguintes restrições:

1. 🚫 **NÃO instale novas dependências:** Nunca execute comandos de instalação (`npm install`, `pnpm add`, `yarn add`) sem pedir autorização prévia e explícita ao desenvolvedor.
2. 🚫 **NÃO altere arquivos de configuração:** Arquivos como `next.config.ts`, `tsconfig.json`, `package.json`, `eslint.config.mjs`, `postcss.config.mjs` e `.gitignore` não devem ser modificados sem autorização expressa.
3. ⚠️ **Preserve o bloco de regras do Next.js:** O bloco `<!-- BEGIN:nextjs-agent-rules -->` no topo deste arquivo é gerado e mantido pelo Next.js e nunca deve ser removido.
4. 🎨 **Foco na experiência Notion-like:** Priorize interfaces limpas, tipografia legível, espaçamentos consistentes com Tailwind v4 e feedback visual imediato ao usuário.
5. 🧩 **Componentes reutilizáveis:** Sempre verifique `features/shared/` antes de criar um novo botão, modal ou input. Utilize o ecossistema do **Shadcn/UI**.
6. 🎯 **Ícones exclusivamente do Lucide:** **TODOS** os ícones utilizados no projeto devem vir exclusivamente da biblioteca **Lucide React** (`lucide-react`). Caso o ícone desejado não exista no catálogo do Lucide, **pare e comunique o desenvolvedor** para escolha manual de alternativa — **não** utilize outras bibliotecas de ícones (Heroicons, Phosphor, Material Icons, etc.) nem SVGs inline customizados sem autorização.
7. 🔤 **Conformidade Tipográfica Obrigatória:** Respeite a seção **6. Diretrizes de Tipografia e Design System**. Use apenas os tokens padrão de tamanho do Tailwind (`text-xs`, `text-sm`, `text-base`, etc.) e utilize `font-inter` para elementos de UI/Sidebar.
