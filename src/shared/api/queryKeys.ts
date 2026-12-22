export const queryKeys = {
  me: ['me'] as const,
  projects: {
    all: ['projects'] as const,
    list: (filters?: Record<string, unknown>) =>
      ['projects', 'list', filters ?? {}] as const,
    detail: (id: string) => ['projects', 'detail', id] as const,
  },
  tasks: {
    all: ['tasks'] as const,
    list: (filters?: Record<string, unknown>) =>
      ['tasks', 'list', filters ?? {}] as const,
    detail: (id: string) => ['tasks', 'detail', id] as const,
    ledger: (limit = 2500) => ['tasks', 'ledger', limit] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: (unreadOnly?: boolean) =>
      ['notifications', 'list', { unreadOnly: Boolean(unreadOnly) }] as const,
  },
  analytics: {
    all: ['analytics'] as const,
    dashboard: (projectId?: string | null) =>
      ['analytics', 'dashboard', { projectId: projectId ?? 'all' }] as const,
  },
} as const;
