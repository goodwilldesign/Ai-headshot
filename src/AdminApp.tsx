import { AdminRoute } from './components/AdminRoute';
import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminUsers } from './pages/admin/Users';
import { AdminPackages } from './pages/admin/Packages';
import { AdminSupport } from './pages/admin/Support';
import { AdminSettings } from './pages/admin/Settings';
import { AdminReports } from './pages/admin/Reports';

function AdminRouter() {
  const path = window.location.pathname;

  if (path === '/admin/users') {
    return <AdminUsers />;
  } else if (path === '/admin/packages') {
    return <AdminPackages />;
  } else if (path === '/admin/support') {
    return <AdminSupport />;
  } else if (path === '/admin/settings') {
    return <AdminSettings />;
  } else if (path === '/admin/reports') {
    return <AdminReports />;
  } else {
    return <AdminDashboard />;
  }
}

export function AdminApp() {
  return (
    <AdminRoute>
      <AdminRouter />
    </AdminRoute>
  );
}
