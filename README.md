
# Projekto Frontend - React + TypeScript + Tailwind

## Live Link: https://projekto-frontend.vercel.app

## Overview
A modern, responsive admin and project management interface with:

* Invitation-based user registration
* Role-based access control
* Project CRUD operations
* User management panel
* Dark/light theme support
* Real-time updates with React Query

## 🚀 Quick Start
Prerequisites

* Node.js 18+
* npm or yarn
* Backend API running on http://localhost:5000

### Installation
After cloning the repository. Open the directory and run this command
```
 npm install
 ```

### Create .env file
cp .env.example .env

### Configure environment variables
VITE_API_BASE_URL=http://localhost:5000/api


### Start development server
```
npm run dev
```

# Open http://localhost:5173
## 📁 Project Structure
```
src/
├── api/                 # API client and endpoints
│   ├── client.ts       # Axios instance with interceptors
│   ├── auth.ts         # Authentication APIs
│   ├── users.ts        # User management APIs
│   └── projects.ts     # Project APIs
├── components/          # React components
│   ├── auth/           # Login and registration forms
│   ├── admin/          # Admin-only components
│   ├── projects/       # Project-related components
│   └── common/         # Shared components (Navbar, Sidebar, etc)
├── context/            # React Context for state
│   └── AuthContext.tsx # Authentication context
|   |__ ThemeContext.tsx
├── hooks/              # Custom React hooks
│   ├── useAuth.ts      # Auth context hook
│   ├── useDebounce.ts  # Debounce hook
│   └── useLocalStorage.ts
├── pages/              # Page components
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── ProjectsPage.tsx
│   └── UserManagementPage.tsx
├── routes/             # Protected routes
│   └── ProtectedRoute.tsx
├── providers/             # Global styles and colors
│   ├── ThemeProvider.tsx       
│   └── AuthProvider.tsx     
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── helpers.ts
├── App.tsx             # Main App component
└── main.tsx            # Entry point
```
## 🎨 Features
### Authentication

* Login with email/password
* Invite-based registration
* JWT token management
* Auto-logout on token expiry

### User Management (Admin)

* View all users with pagination
* Search users by name/email
* Invite new users
* Change user roles
* Activate/deactivate users

### Project Management

* Create new projects
* View all projects
* Filter by status
* Search projects
* Edit projects (admin only)
* Soft delete projects (admin only)
* Deleted projects page (From here any deleted project can be retore or can be deleted permanently)


### Theme & UI

* Dark/Light mode toggle
* Persistent theme preference
* Responsive design (mobile, tablet, desktop)
* Dynamic color configuration
* Smooth transitions and animations

## 🔌 API Integration
### Authentication
typescript 
```
// Login
await authApi.login({ email, password })

// Register with invite
await authApi.registerViaInvite({ token, name, password })

// Invite user
await authApi.inviteUser({ email, role })

// Get current user
await authApi.getCurrentUser()

// Get paginated users
await usersApi.getUsers(page, search)

// Update user role
await usersApi.updateUserRole(userId, role)

// Update user status
await usersApi.updateUserStatus(userId, status)
Projects
typescript// Get projects
await projectsApi.getProjects(page, search, status)

// Get single project
await projectsApi.getProjectById(id)

// Create project
await projectsApi.createProject({ name, description })

// Update project
await projectsApi.updateProject(id, { name, description, status })

// Delete project
await projectsApi.deleteProject(id)
```
## 🏗️ Component Architecture
### Context API
AuthContext manages:

* Current user
* JWT token
* Authentication state
* Theme mode
* Logout function

### React Query
Handles:

* API response caching
* Automatic refetching
* Loading states
* Error handling
* Pagination

### Custom Hooks

* useAuth() - Access auth context
* useDebounce() - Debounce search input
* useLocalStorage() - Persistent storage

## 🎨 Theming

Dark Mode

* Default: System preference detection
* User can toggle in navbar
* Preference saved to localStorage
* All components styled for dark mode

## 🔐 Protected Routes
Routes are protected with role-based access:
```
typescript
// Protected by authentication
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>

// Protected by role
<ProtectedRoute requiredRole={['ADMIN']}>
  <UserManagementPage />
</ProtectedRoute>

```
## 📊 State Management Pattern
### Authentication Flow
* User Login
  ↓
* Token saved to localStorage
  ↓
* User saved to AuthContext
  ↓
* Redirect to dashboard
  ↓
* Token sent in API requests
  ↓
* Auto-logout on 401

### Data Fetching Flow
* Component mounts
  ↓
* React Query fetches data
  ↓
* Cache data locally
  ↓
* Show loading state
  ↓
* Render data
  ↓
* Show error if failed
## 🚢 Building & Deployment
Build
```bash
npm run build
```
## Creates optimized build in dist/
Production Build
bashnpm run build

## Manual chunks:
- react-vendor: React & React Router
- query-vendor: React Query
- main: Application code
Deployment
bash# Vercel
vercel


# Vercel
vercel --prod

## 📝 Environment Variables
.env.local 
* API Configuration
* VITE_API_BASE_URL=http://localhost:5000/api

# Theme
VITE_THEME_MODE=dark


## 🧪 Testing
### Development Testing
Test credentials from backend seeding:

#### Admin
* Email: admin@projekto.com
* Password: admin@123

#### Manager
* Email: manager@projekto.com
* Password: manager@123

#### Staff
* Email: staff@projekto.com
* Password: staff@123

## Test Scenarios

#### Login Flow

* Login with valid credentials
* Login with invalid credentials
* Check token persistence
* Check auto-logout


#### User Management

* Admin can invite users
* Admin can change roles
* Admin can deactivate users
* Non-admin cannot access


#### Project Management

* Anyone can create projects
* Only admin can edit
* Only admin can delete
* Soft delete works correctly



##🐛 Troubleshooting
#### API 404 Errors

* Ensure backend is running on http://localhost:5000
* Check VITE_API_BASE_URL in .env
* Verify endpoints in API client

#### Authentication Issues

* Clear localStorage: localStorage.clear()
* Check token in devtools: localStorage.getItem('auth_token')
* Ensure backend JWT_SECRET matches


#### Build Errors

* Clear node_modules and reinstall
* Delete dist/ and rebuild
* Check TypeScript errors: npm run type-check

## 📚 Technologies

* React 18 - UI library
* TypeScript - Type safety
* Vite - Build tool
* TailwindCSS - Styling
* React Query - Server state
* Axios - HTTP client
* React Router - Routing
* date-fns - Date formatting
* Lucide React - Icons
* React Toastify - Alerts


