import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { logAdminAction } from '../../lib/admin';
import { Package, Plus, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import type { CreditPackage } from '../../lib/credits';

export function AdminPackages() {
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState<CreditPackage | null>(null);
  const [processing, setProcessing] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    credits: '',
    price_inr: '',
    price_usd: '',
    display_order: '',
    is_active: true,
  });

  useEffect(() => {
    loadPackages();
  }, []);

  async function loadPackages() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('credit_packages')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;

      setPackages(data || []);
    } catch (err) {
      console.error('Failed to load packages:', err);
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingPackage(null);
    setFormData({
      name: '',
      credits: '',
      price_inr: '',
      price_usd: '',
      display_order: (packages.length + 1).toString(),
      is_active: true,
    });
    setShowModal(true);
  }

  function openEditModal(pkg: CreditPackage) {
    setEditingPackage(pkg);
    setFormData({
      name: pkg.name,
      credits: pkg.credits.toString(),
      price_inr: pkg.price_inr.toString(),
      price_usd: pkg.price_usd.toString(),
      display_order: pkg.display_order.toString(),
      is_active: pkg.is_active,
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setProcessing(true);

      const packageData = {
        name: formData.name,
        credits: parseInt(formData.credits),
        price_inr: parseFloat(formData.price_inr),
        price_usd: parseFloat(formData.price_usd),
        display_order: parseInt(formData.display_order),
        is_active: formData.is_active,
      };

      if (editingPackage) {
        const { error } = await supabase
          .from('credit_packages')
          .update(packageData)
          .eq('id', editingPackage.id);

        if (error) throw error;

        await logAdminAction(
          'package_update',
          'credit_package',
          editingPackage.id,
          `Updated package: ${formData.name}`,
          packageData
        );
      } else {
        const { error } = await supabase
          .from('credit_packages')
          .insert([packageData]);

        if (error) throw error;

        await logAdminAction(
          'package_create',
          'credit_package',
          'new',
          `Created package: ${formData.name}`,
          packageData
        );
      }

      setShowModal(false);
      loadPackages();
    } catch (err) {
      console.error('Failed to save package:', err);
      alert('Failed to save package');
    } finally {
      setProcessing(false);
    }
  }

  async function handleDelete(pkg: CreditPackage) {
    if (!confirm(`Are you sure you want to delete "${pkg.name}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('credit_packages')
        .delete()
        .eq('id', pkg.id);

      if (error) throw error;

      await logAdminAction(
        'package_delete',
        'credit_package',
        pkg.id,
        `Deleted package: ${pkg.name}`
      );

      loadPackages();
    } catch (err) {
      console.error('Failed to delete package:', err);
      alert('Failed to delete package');
    }
  }

  async function toggleActive(pkg: CreditPackage) {
    try {
      const { error } = await supabase
        .from('credit_packages')
        .update({ is_active: !pkg.is_active })
        .eq('id', pkg.id);

      if (error) throw error;

      await logAdminAction(
        'package_toggle',
        'credit_package',
        pkg.id,
        `${!pkg.is_active ? 'Activated' : 'Deactivated'} package: ${pkg.name}`
      );

      loadPackages();
    } catch (err) {
      console.error('Failed to toggle package:', err);
      alert('Failed to toggle package status');
    }
  }

  return (
    <AdminLayout currentPage="packages">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Credit Packages</h1>
            <p className="text-gray-400">Manage pricing and credit packages</p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Package
          </button>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No packages found</p>
              <button
                onClick={openCreateModal}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Create Your First Package
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`bg-gray-700 border rounded-xl p-6 ${
                    pkg.is_active ? 'border-green-500/30' : 'border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">{pkg.name}</h3>
                      <p className="text-3xl font-bold text-blue-400">{pkg.credits}</p>
                      <p className="text-gray-400 text-sm">credits</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      pkg.is_active
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}>
                      {pkg.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4 pb-4 border-b border-gray-600">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Price (INR)</span>
                      <span className="text-white font-medium">₹{pkg.price_inr}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Price (USD)</span>
                      <span className="text-white font-medium">${pkg.price_usd}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Display Order</span>
                      <span className="text-white font-medium">#{pkg.display_order}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleActive(pkg)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                      title={pkg.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {pkg.is_active ? (
                        <ToggleRight className="w-4 h-4" />
                      ) : (
                        <ToggleLeft className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => openEditModal(pkg)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(pkg)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-4">
              {editingPackage ? 'Edit Package' : 'Create Package'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Package Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Starter Pack"
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-2">Credits</label>
                <input
                  type="number"
                  value={formData.credits}
                  onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                  placeholder="e.g., 100"
                  required
                  min="1"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Price (INR)</label>
                  <input
                    type="number"
                    value={formData.price_inr}
                    onChange={(e) => setFormData({ ...formData, price_inr: e.target.value })}
                    placeholder="e.g., 999"
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Price (USD)</label>
                  <input
                    type="number"
                    value={formData.price_usd}
                    onChange={(e) => setFormData({ ...formData, price_usd: e.target.value })}
                    placeholder="e.g., 12.99"
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-2">Display Order</label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                  placeholder="e.g., 1"
                  required
                  min="1"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 bg-gray-700 border-gray-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="is_active" className="text-gray-400 text-sm">
                  Active (visible to users)
                </label>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  disabled={processing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? 'Saving...' : editingPackage ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
