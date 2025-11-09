import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { FileText, Download, Calendar } from 'lucide-react';

export function AdminReports() {
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<{
    users: number;
    revenue: number;
    credits: number;
    generations: number;
  } | null>(null);

  useEffect(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    setDateRange({
      start: firstDay.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0]
    });
  }, []);

  async function generateReport() {
    if (!dateRange.start || !dateRange.end) {
      alert('Please select both start and end dates');
      return;
    }

    try {
      setLoading(true);

      const { count: newUsers } = await supabase
        .from('user_profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', dateRange.start)
        .lte('created_at', dateRange.end);

      const { data: transactions } = await supabase
        .from('credit_transactions')
        .select('transaction_type, amount')
        .gte('created_at', dateRange.start)
        .lte('created_at', dateRange.end);

      let revenue = 0;
      let creditsUsed = 0;

      transactions?.forEach(tx => {
        if (tx.transaction_type === 'purchased') {
          revenue += tx.amount || 0;
        } else if (tx.transaction_type === 'spent') {
          creditsUsed += Math.abs(tx.amount || 0);
        }
      });

      const { count: generations } = await supabase
        .from('headshot_generations')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', dateRange.start)
        .lte('created_at', dateRange.end);

      setReportData({
        users: newUsers || 0,
        revenue,
        credits: creditsUsed,
        generations: generations || 0
      });
    } catch (err) {
      console.error('Failed to generate report:', err);
      alert('Failed to generate report');
    } finally {
      setLoading(false);
    }
  }

  function downloadReport() {
    if (!reportData) return;

    const csvContent = [
      ['Metric', 'Value'],
      ['New Users', reportData.users],
      ['Revenue (Credits Sold)', reportData.revenue],
      ['Credits Used', reportData.credits],
      ['Generations', reportData.generations],
      ['Date Range', `${dateRange.start} to ${dateRange.end}`]
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${dateRange.start}_to_${dateRange.end}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <AdminLayout currentPage="reports">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Reports</h1>
          <p className="text-gray-400">Generate and download platform reports</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Custom Report</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-gray-400 text-sm mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={generateReport}
                disabled={loading}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                {loading ? 'Generating...' : 'Generate Report'}
              </button>
            </div>
          </div>

          {reportData && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">New Users</p>
                  <p className="text-2xl font-bold text-white">{reportData.users}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Revenue</p>
                  <p className="text-2xl font-bold text-white">₹{reportData.revenue.toLocaleString()}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Credits Used</p>
                  <p className="text-2xl font-bold text-white">{reportData.credits.toLocaleString()}</p>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Generations</p>
                  <p className="text-2xl font-bold text-white">{reportData.generations}</p>
                </div>
              </div>

              <button
                onClick={downloadReport}
                className="w-full md:w-auto px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download CSV Report
              </button>
            </div>
          )}
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Quick Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center gap-3 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left">
              <FileText className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-white font-medium">Today's Activity</p>
                <p className="text-gray-400 text-sm">Quick snapshot of today</p>
              </div>
            </button>
            <button className="flex items-center gap-3 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left">
              <FileText className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-white font-medium">This Month</p>
                <p className="text-gray-400 text-sm">Current month overview</p>
              </div>
            </button>
            <button className="flex items-center gap-3 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left">
              <FileText className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-white font-medium">Last 30 Days</p>
                <p className="text-gray-400 text-sm">Rolling 30-day report</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
