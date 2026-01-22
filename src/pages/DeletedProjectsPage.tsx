import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Trash2, RotateCcw, Loader, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useDebounce } from '../hooks/useDebounce';
import { projectsApi } from '../api/projects';
import type { Project } from '../types';
import { Link } from 'react-router-dom';

export default function DeletedProjectsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const debouncedSearch = useDebounce(search, 500);
  const queryClient = useQueryClient();

  // Fetch deleted projects
  const { data, isLoading, error } = useQuery({
    queryKey: ['projects', 'deleted', page, debouncedSearch],
    queryFn: () => projectsApi.getDeletedProjects(page, debouncedSearch),
  });

  // Restore project mutation
  const restoreMutation = useMutation({
    mutationFn: (id: string) => projectsApi.restoreProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project restored successfully', {
        position: 'top-right',
        autoClose: 3000,
      });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to restore project', {
        position: 'top-right',
        autoClose: 5000,
      });
    },
  });

  // Permanent delete mutation
  const permanentDeleteMutation = useMutation({
    mutationFn: (id: string) => projectsApi.permanentDeleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project permanently deleted', {
        position: 'top-right',
        autoClose: 3000,
      });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete project permanently', {
        position: 'top-right',
        autoClose: 5000,
      });
    },
  });

  // Permanent Delete Toast
  const confirmPermanentDelete = (projectId: string, projectName: string) => {
    toast(
      ({ toastProps }) => (
        <div className="flex flex-col gap-3 p-2">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-destructive dark:text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground">
                Permanently Delete Project?
              </p>
              <p className="mt-1 text-sm text-foreground">
                Delete <strong>"{projectName}"</strong> permanently?
              </p>
              <p className="mt-2 text-sm text-red-500 font-medium">
                This action cannot be undone!
              </p>
            </div>
          </div>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => toast.dismiss(toastProps.toastId)}
              className="flex-1 rounded-lg border border-input bg-background px-4 py-2 text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                permanentDeleteMutation.mutate(projectId);
                toast.dismiss(toastProps.toastId);
              }}
              className="flex-1 rounded-lg bg-destructive px-4 py-2 text-destructive-foreground hover:bg-destructive/90 transition-colors"
            >
              Delete Forever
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
        className: 'dark:bg-gray-700! !border !border-border !shadow-lg !w-96 !max-w-[90vw]',
      }
    );
  };

  // Restore Toast
  const handleRestore = (projectId: string, projectName: string) => {
    toast(
      ({ toastProps }) => (
        <div className="flex flex-col gap-3 p-2">
          <p className="font-medium text-foreground">
            Restore <strong>"{projectName}"</strong>?
          </p>
          <p className="text-sm text-muted-foreground">
            This project will be moved back to active projects.
          </p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => toast.dismiss(toastProps.toastId)}
              className="flex-1 rounded-lg border border-input bg-background px-4 py-2 text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                restoreMutation.mutate(projectId);
                toast.dismiss(toastProps.toastId);
              }}
              className="flex-1 rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Restore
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
        className: 'dark:bg-gray-700! border! border-border! shadow-lg! w-96! max-w-[90vw]!',
      }
    );
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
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
        Failed to load deleted projects. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Deleted Projects</h1>
          {data && (
            <p className="mt-1 text-sm text-muted-foreground">
              {data.pagination.total} deleted project{data.pagination.total !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search deleted projects..."
            className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
          />
        </div>
        <div className='text-right'>
          <Link to="/projects" className="text-sm bg-blue-600 text-white px-3 py-2.5 rounded-lg ">
            Go back
          </Link>
        </div>
      </div>


      {/* Projects Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data?.projects?.length ? (
          data.projects.map((project: Project) => (
            <div
              key={project._id}
              className="flex flex-col rounded-lg border border-destructive/30 bg-card p-6 shadow-sm opacity-75 hover:opacity-100 transition-opacity"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-semibold text-foreground">{project.name}</h3>
                <span className="inline-block rounded-full bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive">
                  Deleted
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                {project.description || 'No description provided'}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Created by {typeof project.createdBy === 'string'
                  ? project.createdBy
                  : project.createdBy?.name || 'Unknown'}
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => handleRestore(project._id, project.name)}
                  disabled={restoreMutation.isPending}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restore
                </button>
                <button
                  onClick={() => confirmPermanentDelete(project._id, project.name)}
                  disabled={permanentDeleteMutation.isPending}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Forever
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-16 text-center">
            <div className="mx-auto max-w-md">
              <div className="mb-4 inline-flex rounded-full bg-muted p-4">
                <Trash2 className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="mb-2 text-lg font-medium text-foreground">
                {search ? 'No deleted projects found' : 'No deleted projects'}
              </p>
              <p className="text-sm text-muted-foreground">
                {search
                  ? 'Try adjusting your search terms'
                  : 'Deleted projects will appear here'}
              </p>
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
    </div>
  );
}
