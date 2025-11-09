import { useState, useEffect } from 'react';
import { Loader, TrendingUp, TrendingDown, CreditCard, Gift, Coins } from 'lucide-react';
import { getCreditTransactions, type CreditTransaction } from '../lib/credits';

export function CreditHistoryTab() {
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    loadTransactions(0);
  }, []);

  const loadTransactions = async (pageNum: number) => {
    try {
      setLoading(true);
      const offset = pageNum * ITEMS_PER_PAGE;
      const data = await getCreditTransactions(ITEMS_PER_PAGE, offset);

      if (pageNum === 0) {
        setTransactions(data);
      } else {
        setTransactions(prev => [...prev, ...data]);
      }

      setHasMore(data.length === ITEMS_PER_PAGE);
    } catch (err) {
      console.error('Error loading transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadTransactions(nextPage);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'purchased':
        return <CreditCard className="w-5 h-5 text-green-500" />;
      case 'earned':
        return <Gift className="w-5 h-5 text-blue-500" />;
      case 'spent':
        return <Coins className="w-5 h-5 text-red-500" />;
      default:
        return <Coins className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'purchased':
      case 'earned':
        return 'text-green-600';
      case 'spent':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatAmount = (amount: number, type: string) => {
    if (type === 'spent') {
      return `-${Math.abs(amount)}`;
    }
    return `+${amount}`;
  };

  if (loading && page === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <Coins className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">No credit transactions yet</p>
        <p className="text-sm text-gray-400 mt-1">Your credit history will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {getTransactionIcon(transaction.transaction_type)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">
                    {transaction.description || 'Credit transaction'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(transaction.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className={`text-sm font-bold ${getTransactionColor(transaction.transaction_type)}`}>
                    {formatAmount(transaction.amount, transaction.transaction_type)} credits
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Balance: {transaction.balance_after}
                  </p>
                </div>
              </div>

              {transaction.transaction_type === 'spent' && (
                <div className="mt-2 text-xs text-gray-600 bg-white px-2 py-1 rounded inline-block">
                  10 credits per generation
                </div>
              )}

              {transaction.payment_id && (
                <div className="mt-2 text-xs text-gray-500">
                  Payment ID: {transaction.payment_id.substring(0, 20)}...
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      {hasMore && (
        <button
          onClick={loadMore}
          disabled={loading}
          className="w-full py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              <span>Loading...</span>
            </>
          ) : (
            <span>Load More</span>
          )}
        </button>
      )}
    </div>
  );
}
