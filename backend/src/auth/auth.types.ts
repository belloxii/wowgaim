export interface AuthenticatedUser { userId: string; email: string; }
export interface PublicUser {
  id: string; email: string; username: string; displayName: string;
  avatarUrl: string | null; bio: string | null; role?: 'USER'|'ADMIN'; createdAt: Date;
}
