import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { projectsApi } from '../../api/projects';
import type { Project } from '../../types';

interface EditProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
}

export default function EditProjectModal({ isOpen, onClose, project }: EditProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'ARCHIVED'>('ACTIVE');
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isOpen && project) {
      setName(project.name || '');
      setDescription(project.description || '');
      setStatus(project.status as 'ACTIVE' | 'ARCHIVED');
      setError('');
    }
  }, [isOpen, project]);

  const mutation = useMutation({
    mutationFn: (payload: { name?: string; description?: string; status?: 'ACTIVE' | 'ARCHIVED' }) =>
      projectsApi.updateProject(project!._id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project updated successfully', {
        position: 'top-right',
        autoClose: 3000,
      });
      onClose();
    },
    onError: (err: any) => {
      const message = err.response?.data?.message || 'Failed to update project';
      setError(message);
      toast.error(message, {
        position: 'top-right',
        autoClose: 5000,
      });
    },
  });

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  if (!name.trim()) {
    setError('Project name is required');
    toast.error('Project name is required');
    return;
  }

  const payload = {
    name: name.trim(),
    description: description.trim() || project?.description || '',
    status,
  };   
  
  if (Object.keys(payload).length === 0) {
    toast.info('No changes detected');
    onClose();
    return;
  }

  mutation.mutate(payload);
};

  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="relative bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">Edit Project</h2>
          <button
            onClick={onClose}
            disabled={mutation.isPending}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-50"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Project Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Website Redesign"
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none disabled:opacity-60"
              required
              disabled={mutation.isPending}
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your project..."
              rows={3}
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none disabled:opacity-60 resize-none"
              disabled={mutation.isPending}
            />
          </div>

          {/* Status */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'ARCHIVED')}
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none disabled:opacity-60"
              disabled={mutation.isPending}
            >
              <option value="ACTIVE">Active</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="flex-1 rounded-lg border border-input bg-background px-4 py-2.5 text-foreground hover:bg-muted disabled:opacity-60 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}