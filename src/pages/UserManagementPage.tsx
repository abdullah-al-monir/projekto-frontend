import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Loader, ChevronLeft, ChevronRight, Trash2, Eye } from 'lucide-react';
import { toast } from 'react-toastify';
import { useDebounce } from '../hooks/useDebounce';
import usersApi from '../api/users';
import InviteModal from '../components/admin/InviteModal';
import UserDetailsModal from '../components/admin/UserDetailsModal';
import type { User } from '../types';

export default function UserManagementPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const debouncedSearch = useDebounce(search, 500);

  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['users', page, debouncedSearch],
    queryFn: () => usersApi.getUsers(page, debouncedSearch),
  });

  // Mutation for updating user status
  const updateStatusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: 'ACTIVE' | 'INACTIVE' }) =>
      usersApi.updateUserStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User status updated successfully', {
        position: 'top-right',
        autoClose: 3000,
      });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update status', {
        position: 'top-right',
        autoClose: 5000,
      });
    },
  });

  // Mutation for deleting user
  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => usersApi.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully', {
        position: 'top-right',
        autoClose: 3000,
      });
      setSelectedUser(null); // close modal if open
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete user', {
        position: 'top-right',
        autoClose: 5000,
      });
    },
  });

  const confirmDelete = (userId: string, userName: string) => {
    toast(
      ({ toastProps }) => (
        <div className="flex flex-col gap-3 p-2">
          <p className="font-medium text-foreground">
            Are you sure you want to delete <strong>"{userName || userId}"</strong>?
          </p>
          <p className="text-sm text-red-500">This action cannot be undone.</p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => toast.dismiss(toastProps.toastId)}
              className="flex-1 rounded-lg border border-input bg-background px-4 py-2 text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                deleteUserMutation.mutate(userId);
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
        className: 'dark:bg-gray-800 w-96 max-w-[90vw] rounded-xl',
      }
    );
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      case 'MANAGER':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'STAFF':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };


  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-destructive">
        Failed to load users. Please try again.
      </div>
    );
  }

  const users = data?.users || [];
  const pagination = data?.pagination || { pages: 1, total: 0 };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your team members and their roles</p>
        </div>
        <button
          onClick={() => setIsInviteOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-5 w-5" />
          Invite User
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2.5 text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
        />
      </div>

      {/* Table / Cards */}
      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-linear-to-br from-primary to-primary/70 flex items-center justify-center text-white font-semibold">
                        {u.name?.charAt(0) || u.email?.charAt(0) || '?'}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-foreground">{u.name || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={u.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as 'ACTIVE' | 'INACTIVE';
                        if (newStatus !== u.status) {
                          updateStatusMutation.mutate({ userId: u._id, status: newStatus });
                        }
                      }}
                      disabled={updateStatusMutation.isPending}
                      className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${u.status === 'ACTIVE'
                        ? 'bg-green-50 text-green-800 border-green-200 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-200 dark:border-green-800/50 dark:hover:bg-green-900/30'
                        : 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-200 dark:border-red-800/50 dark:hover:bg-red-900/30'
                        }`}
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => setSelectedUser(u)}
                        className="text-primary hover:text-primary/80"
                        title="View Details"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => confirmDelete(u._id, u.name || u.email)}
                        disabled={deleteUserMutation.isPending}
                        className="text-destructive hover:text-destructive/80"
                        title="Delete User"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden divide-y divide-border">
          {users.map((u) => (
            <div key={u._id} className="p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded-full bg-linear-to-br from-primary to-primary/70 flex items-center justify-center text-white font-semibold shrink-0">
                  {u.name?.charAt(0) || u.email?.charAt(0) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-foreground">{u.name || 'N/A'} <span className={`inline-flex p-1 rounded-full text-xs font-semibold align-super ${getRoleBadgeColor(u.role)}`}>
                    {u.role}
                  </span></h3>
                  <p className="text-sm text-muted-foreground">{u.email}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <div className="flex items-start gap-3 mt-2">
                      <div className="h-5 w-5 rounded bg-green-100 dark:bg-green-900/30 flex items-center justify-center mt-0.5">
                        <span className="text-xs font-bold text-green-700 dark:text-green-300">
                          {u.status?.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground">Status</p>
                        <select
                          value={u.status}
                          onChange={(e) => {
                            const newStatus = e.target.value as 'ACTIVE' | 'INACTIVE';
                            if (newStatus !== u.status) {
                              updateStatusMutation.mutate({ userId: u._id, status: newStatus });
                            }
                          }}
                          disabled={updateStatusMutation.isPending}
                          className={`mt-1 inline-flex w-full max-w-35 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${u.status === 'ACTIVE'
                            ? 'bg-green-50 text-green-800 border-green-200 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-200 dark:border-green-800/50 dark:hover:bg-green-900/30'
                            : 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-200 dark:border-red-800/50 dark:hover:bg-red-900/30'
                            }`}
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm text-foreground hover:bg-muted"
                    >
                      <Eye className="h-4 w-4" />
                      Details
                    </button>
                    <button
                      onClick={() => confirmDelete(u._id, u.name || u.email)}
                      disabled={deleteUserMutation.isPending}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {users.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            No users found. Try adjusting your search.
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{users.length}</span> of{' '}
            <span className="font-medium text-foreground">{pagination.total}</span> users
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:opacity-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`rounded-lg px-4 py-2 font-medium ${page === p ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                  }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage(Math.min(pagination.pages, page + 1))}
              disabled={page === pagination.pages}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted disabled:opacity-50"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <InviteModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onSuccess={() => {
          setIsInviteOpen(false);
          refetch();
        }}
      />

      <UserDetailsModal
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        user={selectedUser}
      />
    </div>
  );
}