import { useState, useEffect } from 'react';
import { X, Trash2, Loader, History, Coins } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getReadableErrorMessage, retryQuery } from '../lib/database-utils';
import { CreditHistoryTab } from './CreditHistoryTab';

interface HistoryItem {
  id: string;
  original_image_url?: string;
  generated_image_1_url?: string | null;
  preset: string;
  wardrobe: string | null;
  dress_color: string | null;
  pose: string | null;
  framing: string | null;
  created_at: string;
  status: string;
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HistoryModal({ isOpen, onClose }: HistoryModalProps) {
  const [activeTab, setActiveTab] = useState<'generations' | 'credits'>('generations');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    if (isOpen && activeTab === 'generations') {
      setHistory([]);
      setPage(0);
      setHasMore(true);
      fetchHistory(0);
    }
  }, [isOpen, activeTab]);

  const fetchHistory = async (pageNum: number) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setHistory([]);
        setLoading(false);
        return;
      }

      const from = pageNum * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;

      const result = await retryQuery(async () => {
        const { data, error } = await supabase
          .from('headshot_generations')
          .select('id, preset, wardrobe, dress_color, pose, framing, created_at, status')
          .eq('status', 'completed')
          .order('created_at', { ascending: false })
          .range(from, to)
          .limit(ITEMS_PER_PAGE);

        if (error) {
          console.error('Database query error:', error);
          throw error;
        }

        return data;
      }, { retryCount: 2, retryDelay: 500 });

      if (result && result.length > 0) {
        setHistory(prev => pageNum === 0 ? result : [...prev, ...result]);
        setHasMore(result.length === ITEMS_PER_PAGE);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
      const errorMessage = getReadableErrorMessage(error as Error);
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const loadImageForItem = async (itemId: string) => {
    if (loadedImages.has(itemId)) return;

    try {
      const { data, error } = await supabase
        .from('headshot_generations')
        .select('original_image_url, generated_image_1_url')
        .eq('id', itemId)
        .maybeSingle();

      if (error) {
        console.error('Error loading images:', error);
        return;
      }

      if (data) {
        setHistory(prev => prev.map(item =>
          item.id === itemId
            ? { ...item, original_image_url: data.original_image_url, generated_image_1_url: data.generated_image_1_url }
            : item
        ));
        setLoadedImages(prev => new Set(prev).add(itemId));
      }
    } catch (error) {
      console.error('Error loading images:', error);
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchHistory(nextPage);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this generation?')) return;

    setDeletingId(id);
    try {
      const { error } = await supabase
        .from('headshot_generations')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">History</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('generations')}
              className={`flex-1 px-6 py-3 text-sm font-medium transition-colors relative ${
                activeTab === 'generations'
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <History className="w-4 h-4" />
                <span>Generations</span>
              </div>
              {activeTab === 'generations' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('credits')}
              className={`flex-1 px-6 py-3 text-sm font-medium transition-colors relative ${
                activeTab === 'credits'
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Coins className="w-4 h-4" />
                <span>Credit History</span>
              </div>
              {activeTab === 'credits' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'credits' ? (
            <CreditHistoryTab />
          ) : loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No generation history yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="bg-gray-50 rounded-lg p-4 flex gap-4 items-start hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-shrink-0">
                    <div className="text-xs font-semibold text-gray-500 mb-2">Before</div>
                    {item.original_image_url ? (
                      <img
                        src={item.original_image_url}
                        alt="Original"
                        className="w-24 h-32 object-cover rounded-lg border-2 border-gray-300"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EError%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    ) : (
                      <button
                        onClick={() => loadImageForItem(item.id)}
                        className="w-24 h-32 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg flex flex-col items-center justify-center border-2 border-gray-300 hover:from-gray-300 hover:to-gray-400 transition-colors"
                      >
                        <Loader className="w-5 h-5 text-gray-600 mb-1" />
                        <span className="text-xs text-gray-600">Load</span>
                      </button>
                    )}
                  </div>

                  <div className="flex-shrink-0">
                    <div className="text-xs font-semibold text-gray-500 mb-2">After</div>
                    {item.generated_image_1_url !== undefined ? (
                      item.generated_image_1_url ? (
                        <img
                          src={item.generated_image_1_url}
                          alt="Generated"
                          className="w-24 h-32 object-cover rounded-lg border-2 border-blue-500"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EError%3C/text%3E%3C/svg%3E';
                          }}
                        />
                      ) : (
                        <div className="w-24 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                          <span className="text-xs text-gray-400">No image</span>
                        </div>
                      )
                    ) : (
                      <button
                        onClick={() => loadImageForItem(item.id)}
                        className="w-24 h-32 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex flex-col items-center justify-center border-2 border-blue-300 hover:from-blue-200 hover:to-blue-300 transition-colors"
                      >
                        <Loader className="w-5 h-5 text-blue-600 mb-1" />
                        <span className="text-xs text-blue-600">Load</span>
                      </button>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-gray-800">
                        {item.preset.charAt(0).toUpperCase() + item.preset.slice(1)} Preset
                      </p>
                      {item.wardrobe && (
                        <p className="text-xs text-gray-600">
                          Wardrobe: {item.wardrobe.charAt(0).toUpperCase() + item.wardrobe.slice(1)}
                        </p>
                      )}
                      {item.dress_color && (
                        <p className="text-xs text-gray-600">
                          Color: {item.dress_color.charAt(0).toUpperCase() + item.dress_color.slice(1)}
                        </p>
                      )}
                      {item.pose && (
                        <p className="text-xs text-gray-600">
                          Pose: {item.pose.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                        </p>
                      )}
                      {item.framing && (
                        <p className="text-xs text-gray-600">
                          Framing: {item.framing.charAt(0).toUpperCase() + item.framing.slice(1)}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(item.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    className="p-2 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {deletingId === item.id ? (
                      <Loader className="w-4 h-4 text-red-500 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 text-red-500" />
                    )}
                  </button>
                </div>
              ))}

              {hasMore && !loading && (
                <button
                  onClick={loadMore}
                  className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                >
                  Load More
                </button>
              )}

              {loading && page > 0 && (
                <div className="flex items-center justify-center py-4">
                  <Loader className="w-6 h-6 text-blue-500 animate-spin" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
