export interface AdminUser {
  id: string;
  username: string;
  role: 'admin';
  lastLoginAt: string | null;
}
