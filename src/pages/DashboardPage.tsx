import { useQuery } from '@tanstack/react-query';
import { Folder, Users, BarChart3, TrendingUp } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import projectsApi from '../api/projects';
import usersApi from '../api/users';

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: projectsData } = useQuery({
    queryKey: ['projects', 1],
    queryFn: () => projectsApi.getProjects(1, '', ''),
  });

  const { data: usersData } = useQuery({
    queryKey: ['users', 1],
    queryFn: () => usersApi.getUsers(1, ''),
    enabled: user?.role === 'ADMIN',
  });

  const stats = [
    {
      icon: Folder,
      label: 'Total Projects',
      value: projectsData?.pagination.total || 0,
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    },
    {
      icon: Users,
      label: 'Total Users',
      value: usersData?.pagination.total || 0,
      color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
      adminOnly: true,
    },
    {
      icon: TrendingUp,
      label: 'Active Users',
      value: usersData?.users?.filter(u => u.status === 'ACTIVE').length || 0,
      color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
      adminOnly: true,
    },
    {
      icon: BarChart3,
      label: 'Your Projects',
      value: projectsData?.projects?.filter(p => p.createdBy === user?._id).length || 0,
      color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.name}!
        </h1>
        <p className="mt-2 text-muted-foreground">
          Here's what's happening in your workspace
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats
          .filter(stat => !stat.adminOnly || user?.role === 'ADMIN')
          .map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="rounded-lg border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`rounded-lg p-3 ${stat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </div>
            );
          })}
      </div>
      <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-foreground">Recent Projects</h2>
        {projectsData?.projects && projectsData.projects.length > 0 ? (
          <div className="space-y-3">
            {projectsData.projects.slice(0, 5).map((project) => (
              <div
                key={project._id}
                className="flex items-center justify-between rounded-lg bg-muted/50 p-3 hover:bg-muted"
              >
                <div>
                  <p className="font-medium text-foreground">{project.name}</p>
                  <p className="text-sm text-muted-foreground">{project.description || 'No description'}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                  project.status === 'ACTIVE' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200' : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200'
                }`}>
                  {project.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-muted-foreground">No projects yet. Create one to get started!</p>
        )}
      </div>
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-primary">
        <strong>Your Role:</strong> {user?.role} - {
          user?.role === 'ADMIN' ? 'Full system access' :
          user?.role === 'MANAGER' ? 'Create and manage projects' :
          'Create and view projects'
        }
      </div>
    </div>
  );
}