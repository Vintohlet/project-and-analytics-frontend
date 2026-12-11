export type UserRole = 'ADMIN' | 'MANAGER' | 'USER';

export interface UserSettings {
  theme?: 'light' | 'dark' | 'system';
  language?: 'en' | 'ru';
  emailNotifications?: boolean;
  compactMode?: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: UserRole;
  avatarUrl: string | null;
  settings: UserSettings;
  createdAt: string;
  updatedAt: string;
  _count?: {
    ownedProjects: number;
    assignedTasks: number;
  };
  unreadNotifications?: number;
}

export interface AuthResponse {
  accessToken: string;
  user: UserProfile;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  username: string;
  email: string;
  password: string;
}
