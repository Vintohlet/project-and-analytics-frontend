export interface ProfileSettings {
  theme?: 'light' | 'dark' | 'system';
  language?: 'en' | 'ru';
  emailNotifications?: boolean;
  compactMode?: boolean;
}

export interface ProfileData {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: 'ADMIN' | 'MANAGER' | 'USER';
  avatarUrl: string | null;
  settings: ProfileSettings;
  createdAt: string;
  updatedAt: string;
  _count?: {
    ownedProjects: number;
    assignedTasks: number;
  };
  unreadNotifications?: number;
}

export interface UpdateProfilePayload {
  fullName?: string;
  username?: string;
  avatarUrl?: string | null;
}

export interface UpdateSettingsPayload {
  language?: 'en' | 'ru';
  emailNotifications?: boolean;
  compactMode?: boolean;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
