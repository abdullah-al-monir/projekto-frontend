import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Folder, Users, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MenuItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
  adminOnly?: boolean;
}

const MENU_ITEMS: MenuItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Folder, label: 'Projects', path: '/projects' },
  { icon: Users, label: 'Users', path: '/users', adminOnly: true },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const location = useLocation();

  const items = MENU_ITEMS.filter(
    (item) => !item.adminOnly || user?.role === 'ADMIN'
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 md:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 transform overflow-y-auto border-r border-border bg-background transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header / Logo */}
        <div className="sticky top-0 z-10 bg-background border-b border-border px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo placeholder - you can replace with SVG or image */}
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-sm">
              P
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">Projekto</h1>
              <p className="text-xs text-muted-foreground">Project Hub</p>
            </div>
          </div>

          {/* Close button - visible only on mobile */}
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:bg-muted md:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 py-6 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`group flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary/10 text-primary border-l-4 border-primary font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Info - pinned at bottom */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-border bg-background/95 backdrop-blur-sm p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium">
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {user?.name || 'User'}
              </p>
              <span className="inline-block mt-0.5 px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary">
                {user?.role || 'Guest'}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}