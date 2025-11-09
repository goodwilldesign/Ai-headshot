import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { logAdminAction } from '../../lib/admin';
import { Save, Settings as SettingsIcon } from 'lucide-react';

interface Setting {
  id: string;
  key: string;
  value: unknown;
  description: string;
  category: string;
}

export function AdminSettings() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('general');

  const categories = ['general', 'payment', 'email', 'features', 'api'];

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .order('category', { ascending: true });

      if (error) throw error;

      setSettings(data || []);
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(setting: Setting, newValue: unknown) {
    try {
      setSaving(true);

      const { error } = await supabase
        .from('site_settings')
        .update({
          value: newValue as never,
          updated_by: (await supabase.auth.getUser()).data.user?.id,
          updated_at: new Date().toISOString()
        })
        .eq('id', setting.id);

      if (error) throw error;

      await logAdminAction(
        'setting_update',
        'site_settings',
        setting.key,
        `Updated ${setting.key} setting`,
        { key: setting.key, old_value: setting.value, new_value: newValue }
      );

      setSettings(prev => prev.map(s =>
        s.id === setting.id ? { ...s, value: newValue } : s
      ));
    } catch (err) {
      console.error('Failed to save setting:', err);
      alert('Failed to save setting');
    } finally {
      setSaving(false);
    }
  }

  function renderSettingInput(setting: Setting) {
    const value = setting.value;

    if (typeof value === 'boolean') {
      return (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={value}
            onChange={(e) => handleSave(setting, e.target.checked)}
            disabled={saving}
            className="w-4 h-4 bg-gray-700 border-gray-600 rounded focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-gray-400 text-sm">{setting.description}</span>
        </div>
      );
    }

    if (typeof value === 'number') {
      return (
        <div className="flex gap-2">
          <input
            type="number"
            defaultValue={value}
            onBlur={(e) => {
              const newValue = parseFloat(e.target.value);
              if (!isNaN(newValue) && newValue !== value) {
                handleSave(setting, newValue);
              }
            }}
            disabled={saving}
            className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      );
    }

    if (typeof value === 'string') {
      const strValue = value.replace(/^"|"$/g, '');

      if (strValue.length > 100) {
        return (
          <textarea
            defaultValue={strValue}
            onBlur={(e) => {
              const newValue = `"${e.target.value}"`;
              if (newValue !== value) {
                handleSave(setting, newValue);
              }
            }}
            disabled={saving}
            rows={4}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        );
      }

      return (
        <input
          type="text"
          defaultValue={strValue}
          onBlur={(e) => {
            const newValue = `"${e.target.value}"`;
            if (newValue !== value) {
              handleSave(setting, newValue);
            }
          }}
          disabled={saving}
          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      );
    }

    return (
      <textarea
        defaultValue={JSON.stringify(value, null, 2)}
        onBlur={(e) => {
          try {
            const newValue = JSON.parse(e.target.value);
            if (JSON.stringify(newValue) !== JSON.stringify(value)) {
              handleSave(setting, newValue);
            }
          } catch (err) {
            alert('Invalid JSON format');
          }
        }}
        disabled={saving}
        rows={4}
        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />
    );
  }

  const filteredSettings = settings.filter(s => s.category === selectedCategory);

  return (
    <AdminLayout currentPage="settings">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Site Settings</h1>
          <p className="text-gray-400">Configure your application settings</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
          <div className="flex border-b border-gray-700 overflow-x-auto">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : filteredSettings.length === 0 ? (
              <div className="text-center py-12">
                <SettingsIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No settings in this category</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredSettings.map((setting) => (
                  <div key={setting.id} className="bg-gray-700 rounded-lg p-4">
                    <div className="mb-3">
                      <h3 className="text-white font-medium mb-1">
                        {setting.key.split('_').map(word =>
                          word.charAt(0).toUpperCase() + word.slice(1)
                        ).join(' ')}
                      </h3>
                      <p className="text-gray-400 text-sm">{setting.description}</p>
                    </div>
                    {renderSettingInput(setting)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-600/10 border border-blue-500/30 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Save className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-blue-400 font-medium mb-1">Auto-save enabled</p>
              <p className="text-blue-300/70 text-sm">
                Settings are automatically saved when you change them. No need to click a save button.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
