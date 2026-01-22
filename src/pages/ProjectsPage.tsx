import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Trash2, Edit2, Loader } from 'lucide-react';
import { toast } from 'react-toastify';
import { useDebounce } from '../hooks/useDebounce';
import CreateProjectModal from '../components/projects/CreateProjectModal';
import EditProjectModal from '../components/projects/EditProjectModal';
import useAuth from '../hooks/useAuth';
import { projectsApi } from '../api/projects';
import type { Project } from '../types';
import { Link } from 'react-router-dom';

export default function ProjectsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const debouncedSearch = useDebounce(search, 500);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch projects with filters
  const { data, isLoading, error } = useQuery({
    queryKey: ['projects', page, debouncedSearch, status],
    queryFn: () => projectsApi.getProjects(page, debouncedSearch, status),
  });

  // Delete project mutation
  const deleteProjectMutation = useMutation({
    mutationFn: (id: string) => projectsApi.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted successfully', {
        position: 'top-right',
        autoClose: 3000,
      });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete project', {
        position: 'top-right',
        autoClose: 5000,
      });
    },
  });

  const confirmDelete = (projectId: string, projectName: string) => {
    toast(
      ({ toastProps }) => (
        <div className="flex flex-col gap-3 p-2">
          <p className="font-medium text-foreground">
            Are you sure you want to delete <strong>"{projectName}"</strong>?
          </p>
          <p className="text-sm text-red-500">
            This action cannot be undone.
          </p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => {
                toast.dismiss(toastProps.toastId);
              }}
              className="flex-1 rounded-lg border border-input bg-background px-4 py-2 text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                deleteProjectMutation.mutate(projectId);
                toast.dismiss(toastProps.toastId);
              }}
              className="flex-1 rounded-lg bg-destructive px-4 py-2 text-destructive-foreground hover:bg-destructive/90"
            >
              Yes, Delete
            </button>
          </div>
        </div>
      ),
      {
        position: 'top-center',
        autoClose: false,
        closeButton: false,
        draggable: false,
        closeOnClick: false,
        className: 'dark:bg-gray-700! w-96! max-w-[90vw]!',
      }
    );
  };

  // Reset to page 1 when filters change
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-destructive">
        Failed to load projects. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Projects</h1>
          {data && (
            <p className="mt-1 text-sm text-muted-foreground">
              Showing {data.projects.length} of {data.pagination.total} projects
            </p>
          )}
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-5 w-5" />
          New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search projects by name or description..."
            className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </div>
        <select
          value={status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="rounded-lg border border-input bg-background px-4 py-2.5 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none min-w-37.5"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>
      {
        user?.role === 'ADMIN' && (
          <div className='text-right'>
            <Link to="/projects/deleted" className="text-sm bg-red-600 text-white px-3 py-2.5 rounded-lg ">
              View Deleted Projects
            </Link>
          </div>
        )
      }
      {/* Projects Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data?.projects?.length ? (
          data.projects.map((project) => (
            <div
              key={project._id}
              className="flex flex-col rounded-lg border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-lg font-semibold text-foreground">{project.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                {project.description || 'No description provided'}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Created by {typeof project.createdBy === 'string'
                  ? project.createdBy
                  : project.createdBy?.name || 'Unknown'}
              </p>
              <span
                className={`mt-4 inline-block self-start rounded-full px-3 py-1 text-xs font-medium ${project.status === 'ACTIVE'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
                  }`}
              >
                {project.status}
              </span>

              {user?.role === 'ADMIN' && (
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => {
                      setSelectedProject(project);
                      setIsEditModalOpen(true);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => confirmDelete(project._id, project.name)}
                    disabled={deleteProjectMutation.isPending}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full py-16 text-center">
            <div className="mx-auto max-w-md">
              <div className="mb-4 inline-flex rounded-full bg-muted p-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="mb-2 text-lg font-medium text-foreground">
                {search || status !== 'ALL' ? 'No projects found' : 'No projects yet'}
              </p>
              <p className="mb-6 text-sm text-muted-foreground">
                {search || status !== 'ALL'
                  ? 'Try adjusting your filters or search terms'
                  : 'Get started by creating your first project'}
              </p>
              {(!search && status === 'ALL') && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  Create First Project
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Pagination */}
      {data && data.pagination.pages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-8">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="rounded-lg border border-input bg-background px-4 py-2 font-medium text-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>

          {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((p) => {
            // Show first page, last page, current page, and pages around current
            const showPage =
              p === 1 ||
              p === data.pagination.pages ||
              (p >= page - 1 && p <= page + 1);

            const showEllipsis =
              (p === 2 && page > 3) ||
              (p === data.pagination.pages - 1 && page < data.pagination.pages - 2);

            if (!showPage && !showEllipsis) return null;

            if (showEllipsis) {
              return (
                <span key={p} className="px-2 text-muted-foreground">
                  ...
                </span>
              );
            }

            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`rounded-lg px-4 py-2 font-medium transition-colors ${page === p
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-input bg-background text-foreground hover:bg-muted'
                  }`}
              >
                {p}
              </button>
            );
          })}

          <button
            onClick={() => setPage(Math.min(data.pagination.pages, page + 1))}
            disabled={page === data.pagination.pages}
            className="rounded-lg border border-input bg-background px-4 py-2 font-medium text-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* Modals */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <EditProjectModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedProject(null);
        }}
        project={selectedProject}
      />
    </div>
  );
}