import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AdminApp } from './AdminApp.tsx';
import { Login } from './pages/Login.tsx';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { CreditProvider } from './contexts/CreditContext.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import './index.css';

function Root() {
  const { user, loading } = useAuth();
  const [isOAuthCallback, setIsOAuthCallback] = useState(false);

  useEffect(() => {
    const hasOAuthHash = window.location.hash.includes('access_token') ||
                         window.location.hash.includes('error');

    if (hasOAuthHash) {
      setIsOAuthCallback(true);
      const timer = setTimeout(() => {
        setIsOAuthCallback(false);
        window.history.replaceState(null, '', window.location.pathname);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, []);

  if (loading || isOAuthCallback) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">
            {isOAuthCallback ? 'Completing sign in...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (window.location.pathname.startsWith('/admin')) {
    return <AdminApp />;
  }

  return (
    <ProtectedRoute>
      <CreditProvider>
        <App />
      </CreditProvider>
    </ProtectedRoute>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </StrictMode>
);
