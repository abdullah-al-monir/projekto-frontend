import type { Project, ProjectsListResponse, ProjectStatus } from "../types";
import { apiClient } from "./client";

interface CreateProjectPayload {
  name: string;
  description?: string;
}

interface UpdateProjectPayload {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}

export const projectsApi = {
  /**
   * Get paginated list of projects with filters
   */
  getProjects: async (
    page: number = 1,
    search: string = "",
    status: string = "",
  ) => {
    const { data } = await apiClient.get<{
      status: string;
      data: ProjectsListResponse;
    }>("/projects", {
      params: { page, search, status, showDeleted: "false" },
    });
    return data.data;
  },

  /**
   * Get single project by ID
   */
  getProjectById: async (id: string) => {
    const { data } = await apiClient.get<{
      status: string;
      data: { project: Project };
    }>(`/projects/${id}`);
    return data.data.project;
  },

  /**
   * Create new project
   */
  createProject: async (payload: CreateProjectPayload) => {
    const { data } = await apiClient.post<{
      status: string;
      data: { project: Project };
    }>("/projects", payload);
    return data.data.project;
  },

  /**
   * Update project (admin only)
   */
  updateProject: async (id: string, payload: UpdateProjectPayload) => {
    const { data } = await apiClient.patch<{
      status: string;
      data: { project: Project };
    }>(`/projects/${id}`, payload);
    return data.data.project;
  },

  /**
   * Soft delete project (admin only)
   */
  deleteProject: async (id: string) => {
    const { data } = await apiClient.delete<{
      status: string;
      message: string;
    }>(`/projects/${id}`);
    return data;
  },

  /**
   * Archive project
   */
  archiveProject: async (id: string) => {
    const { data } = await apiClient.patch<{
      status: string;
      data: { project: Project };
    }>(`/projects/${id}`, { status: "ARCHIVED" });
    return data.data.project;
  },

  /**
   * Restore archived project
   */
  restoreArchivedProject: async (id: string) => {
    const { data } = await apiClient.patch<{
      status: string;
      data: { project: Project };
    }>(`/projects/${id}`, { status: "ACTIVE" });
    return data.data.project;
  },

  /**
   * Search projects
   */
  searchProjects: async (query: string) => {
    const { data } = await apiClient.get<{
      status: string;
      data: ProjectsListResponse;
    }>("/projects/search", {
      params: { q: query },
    });
    return data.data;
  },

  /**
   * Get projects by status
   */
  getProjectsByStatus: async (status: ProjectStatus) => {
    const { data } = await apiClient.get<{
      status: string;
      data: ProjectsListResponse;
    }>("/projects/status", {
      params: { status },
    });
    return data.data;
  },

  /**
   * Get deleted projects with pagination
   */
  getDeletedProjects: async (page: number = 1, search: string = "") => {
    const { data } = await apiClient.get<{
      status: string;
      data: ProjectsListResponse;
    }>("/projects", {
      params: { page, search, showDeleted: "true" },
    });
    return data.data;
  },

  /**
   * Restore deleted project (admin only)
   */
  restoreProject: async (id: string) => {
    const { data } = await apiClient.patch<{
      status: string;
      data: { project: Project };
    }>(`/projects/restore/${id}`);
    return data.data.project;
  },

  /**
   * Permanently delete project (admin only)
   */
  permanentDeleteProject: async (id: string) => {
    const { data } = await apiClient.delete<{
      status: string;
      message: string;
    }>(`/projects/permanent/${id}`);
    return data;
  },
};

export default projectsApi;
