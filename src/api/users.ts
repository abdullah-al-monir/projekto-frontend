import type { User, UserRole, UsersListResponse, UserStatus } from "../types";
import { apiClient } from "./client";

export const usersApi = {
  /**
   * Get paginated list of users
   */
  getUsers: async (page: number = 1, search: string = "") => {
    const { data } = await apiClient.get<{
      status: string;
      data: UsersListResponse;
    }>("/users", {
      params: { page, search },
    });
    return data.data;
  },

  /**
   * Get single user by ID
   */
  getUserById: async (userId: string) => {
    const { data } = await apiClient.get<{
      status: string;
      data: { user: User };
    }>(`/users/${userId}`);
    return data.data.user;
  },

  /**
   * Update user role
   */
  updateUserRole: async (userId: string, role: UserRole) => {
    const { data } = await apiClient.patch<{
      status: string;
      data: { user: User };
    }>(`/users/${userId}/role`, { role });
    return data.data.user;
  },

  /**
   * Update user status (ACTIVE/INACTIVE)
   */
  updateUserStatus: async (userId: string, status: UserStatus) => {
    const { data } = await apiClient.patch<{
      status: string;
      data: { user: User };
    }>(`/users/${userId}/status`, { status });
    return data.data.user;
  },

  /**
   * Delete user
   */
  deleteUser: async (userId: string) => {
    const { data } = await apiClient.delete<{
      status: string;
      message: string;
    }>(`/users/${userId}`);
    return data;
  },

  /**
   * Search users
   */
  searchUsers: async (query: string) => {
    const { data } = await apiClient.get<{
      status: string;
      data: UsersListResponse;
    }>("/users/search", {
      params: { q: query },
    });
    return data.data;
  },
};

export default usersApi;
