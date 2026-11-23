export const routes = {
  editor: (bookId: number | string, chapterId?: number | string): string => {
    const base = `/editor/${bookId}`;
    return chapterId ? `${base}/${chapterId}` : base;
  },
  home: '/inicio',
  login: '/login',
  register: '/register',
} as const;