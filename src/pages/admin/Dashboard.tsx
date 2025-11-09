import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { getAdminStats } from '../../lib/admin';
import { Users, DollarSign, Zap, Image, TrendingUp, UserPlus, Package, MessageSquare } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: string;
  trendUp?: boolean;
}

function StatCard({ title, value, icon: Icon, trend, trendUp }: StatCardProps) {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-blue-600/10 rounded-lg flex items-center justify-center">
          <Icon className="w-6 h-6 text-blue-500" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm ${trendUp ? 'text-green-500' : 'text-red-500'}`}>
            <TrendingUp className={`w-4 h-4 ${!trendUp && 'rotate-180'}`} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <h3 className="text-gray-400 text-sm mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

export function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRevenue: 0,
    totalCreditsUsed: 0,
    totalGenerations: 0,
    activeUsers: 0,
    newUsersToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getAdminStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  if (loading) {
    return (
      <AdminLayout currentPage="dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout currentPage="dashboard">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-gray-400">Overview of your platform's performance</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Users"
            value={stats.totalUsers.toLocaleString()}
            icon={Users}
            trend="+12%"
            trendUp={true}
          />
          <StatCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString()}`}
            icon={DollarSign}
            trend="+8%"
            trendUp={true}
          />
          <StatCard
            title="Credits Used"
            value={stats.totalCreditsUsed.toLocaleString()}
            icon={Zap}
          />
          <StatCard
            title="Total Generations"
            value={stats.totalGenerations.toLocaleString()}
            icon={Image}
          />
          <StatCard
            title="Active Users (24h)"
            value={stats.activeUsers.toLocaleString()}
            icon={Users}
          />
          <StatCard
            title="New Users Today"
            value={stats.newUsersToday.toLocaleString()}
            icon={UserPlus}
          />
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <a
              href="/admin/users"
              className="flex items-center gap-3 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <Users className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-white font-medium">Manage Users</p>
                <p className="text-gray-400 text-sm">View and edit user accounts</p>
              </div>
            </a>
            <a
              href="/admin/packages"
              className="flex items-center gap-3 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <Package className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-white font-medium">Credit Packages</p>
                <p className="text-gray-400 text-sm">Manage pricing and packages</p>
              </div>
            </a>
            <a
              href="/admin/support"
              className="flex items-center gap-3 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <MessageSquare className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-white font-medium">Support Tickets</p>
                <p className="text-gray-400 text-sm">Help users resolve issues</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
