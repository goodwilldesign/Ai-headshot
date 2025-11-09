import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkIsAdmin } from '../lib/admin';
import { ShieldAlert } from 'lucide-react';

interface AdminRouteProps {
  children: React.ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function verifyAdmin() {
      if (authLoading) {
        console.log('AdminRoute: Auth still loading...');
        return;
      }

      if (!user) {
        console.log('AdminRoute: No user found');
        setIsAdmin(false);
        setChecking(false);
        return;
      }

      try {
        console.log('AdminRoute: Checking admin status for user:', user.id);
        const adminStatus = await checkIsAdmin();
        console.log('AdminRoute: Admin status:', adminStatus);
        setIsAdmin(adminStatus);
      } catch (err) {
        console.error('Admin verification error:', err);
        setIsAdmin(false);
      } finally {
        setChecking(false);
      }
    }

    verifyAdmin();
  }, [user, authLoading]);

  if (authLoading || checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300 font-medium">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center p-6">
        <div className="bg-gray-800 border border-red-500/20 rounded-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-gray-400 mb-6">
            You do not have permission to access the admin panel. Please contact an administrator if you believe this is an error.
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Return to Home
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
