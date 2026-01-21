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
  {
    icon: LayoutDashboard,
    label: 'Dashboard',
    path: '/',
  },
  {
    icon: Folder,
    label: 'Projects',
    path: '/projects',
  },
  {
    icon: Users,
    label: 'Users',
    path: '/users',
    adminOnly: true,
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const location = useLocation();

  const items = MENU_ITEMS.filter(
    (item) => !item.adminOnly || user?.role === 'ADMIN'
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static
          left-0 top-16 md:top-0
          h-[calc(100vh-64px)] md:h-screen
          w-64
          bg-gray-50 dark:bg-slate-800
          border-r border-gray-200 dark:border-slate-700
          overflow-y-auto
          transition-transform duration-300 ease-in-out
          z-30
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <button
          onClick={onClose}
          className="md:hidden absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg"
        >
          <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>

        {/* Menu Items */}
        <div className="p-4 space-y-2 pt-12 md:pt-4">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg font-medium
                  transition-all duration-200
                  ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                  }
                `}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
                {isActive && (
                  <div className="ml-auto w-1 h-6 bg-white rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <div className="text-xs text-gray-600 dark:text-gray-400">
            <p className="font-semibold mb-1">Logged in as:</p>
            <p className="truncate">{user?.name}</p>
            <p className="text-blue-600 dark:text-blue-400 font-medium mt-1">
              {user?.role}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}