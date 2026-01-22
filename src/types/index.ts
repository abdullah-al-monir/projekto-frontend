export type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF';
export type UserStatus = 'ACTIVE' | 'INACTIVE';
export type ProjectStatus = 'ACTIVE' | 'ARCHIVED' | 'DELETED';
export type ThemeMode = 'light' | 'dark';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  invitedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  isDeleted: boolean;
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaginationData {
  page: number;
  pageSize: number;
  total: number;
  pages: number;
}

export interface UsersListResponse {
  users: User[];
  pagination: PaginationData;
}

export interface ProjectsListResponse {
  projects: Project[];
  pagination: PaginationData;
}