// components/admin/UserDetailsModal.tsx
import { X, User as UserIcon, Mail, Shield, Calendar } from 'lucide-react';
import type { User } from '../../types';

interface UserDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

export default function UserDetailsModal({ isOpen, onClose, user }: UserDetailsModalProps) {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
       <div className="relative bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full p-6 space-y-4 overflow-hidden">
        {/* Header - same style as InviteModal */}
        <div className="px-6 py-5 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <UserIcon className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">User Details</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-muted-foreground hover:bg-muted transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Avatar & Basic Info */}
          <div className="flex flex-col items-center text-center pb-6 border-b border-border">
            <div className="h-20 w-20 rounded-full bg-linear-to-br from-primary to-primary/70 flex items-center justify-center text-white text-2xl font-bold mb-4 shadow-md">
              {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <h3 className="text-xl font-semibold text-foreground">
              {user.name || 'Unnamed User'}
            </h3>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
              <Mail className="h-4 w-4" />
              {user.email}
            </p>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Role */}
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Role</p>
                <p className="font-medium text-foreground mt-0.5">{user.role}</p>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-start gap-3">
              <div className="h-5 w-5 rounded bg-green-100 dark:bg-green-900/30 flex items-center justify-center mt-0.5">
                <span className="text-xs font-bold text-green-700 dark:text-green-300">
                  {user.status?.charAt(0)}
                </span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium mt-0.5 ${user.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    }`}
                >
                  {user.status || 'Unknown'}
                </span>
              </div>
            </div>

            {/* Created At */}
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Created At</p>
                <p className="font-medium text-foreground mt-0.5">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - only Close button */}
        <div className="flex justify-end px-6 py-5 border-t border-border bg-muted/30">
          <button
            onClick={onClose}
            className="rounded-lg bg-primary px-6 py-2.5 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}