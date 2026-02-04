import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AuthGuard } from './components/layout/AuthGuard';
import { AppShell } from './components/layout/AppShell';
import { Dashboard } from './pages/Dashboard';
import { Accounts } from './pages/Accounts';
import { Records } from './pages/Records';
import { Categories } from './pages/Categories';
import { Labels } from './pages/Labels';
import { Templates } from './pages/Templates';
import { Settings } from './pages/Settings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  {
    element: <AuthGuard />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <Dashboard /> },
          { path: '/accounts', element: <Accounts /> },
          { path: '/records', element: <Records /> },
          { path: '/categories', element: <Categories /> },
          { path: '/labels', element: <Labels /> },
          { path: '/templates', element: <Templates /> },
          { path: '/settings', element: <Settings /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
