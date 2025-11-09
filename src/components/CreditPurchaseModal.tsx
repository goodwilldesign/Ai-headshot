import { useState, useEffect } from 'react';
import { X, Coins, Loader, Sparkles, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCredits } from '../contexts/CreditContext';
import { getAvailableCreditPackages, type CreditPackage } from '../lib/credits';
import {
  loadRazorpayScript,
  createRazorpayOrder,
  handlePaymentSuccess,
  handlePaymentFailure,
  openRazorpayCheckout,
  type RazorpayPaymentResponse,
} from '../lib/razorpay';

interface CreditPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreditPurchaseModal({ isOpen, onClose }: CreditPurchaseModalProps) {
  const { user } = useAuth();
  const { balance, refreshBalance } = useCredits();
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPackageId, setProcessingPackageId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [purchasedCredits, setPurchasedCredits] = useState(0);

  useEffect(() => {
    if (isOpen) {
      loadPackages();
    }
  }, [isOpen]);

  const loadPackages = async () => {
    try {
      setLoading(true);
      const data = await getAvailableCreditPackages();
      setPackages(data);
    } catch (err) {
      console.error('Error loading packages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (pkg: CreditPackage) => {
    try {
      setProcessingPackageId(pkg.id);

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        alert('Failed to load payment gateway. Please try again.');
        setProcessingPackageId(null);
        return;
      }

      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        alert('Payment gateway not configured. Please contact support.');
        setProcessingPackageId(null);
        return;
      }

      const orderData = await createRazorpayOrder(
        pkg.id,
        pkg.price_inr * 100,
        'INR',
        pkg.credits
      );

      if (!orderData) {
        alert('Failed to create order. Please try again.');
        setProcessingPackageId(null);
        return;
      }

      openRazorpayCheckout({
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'HeadshotGenius',
        description: `${pkg.name} - ${pkg.credits} Credits`,
        order_id: orderData.orderId,
        handler: async (response: RazorpayPaymentResponse) => {
          const result = await handlePaymentSuccess(
            response,
            pkg.credits,
            pkg.name
          );

          if (result.success) {
            setPurchasedCredits(pkg.credits);
            setShowSuccess(true);
            await refreshBalance();
            setTimeout(() => {
              setShowSuccess(false);
              onClose();
            }, 3000);
          } else {
            alert(`Payment succeeded but failed to add credits: ${result.error}`);
          }
          setProcessingPackageId(null);
        },
        prefill: {
          email: user?.email || '',
        },
        theme: {
          color: '#3b82f6',
        },
        modal: {
          ondismiss: () => {
            handlePaymentFailure(orderData.orderId);
            setProcessingPackageId(null);
          },
        },
      });
    } catch (err) {
      console.error('Purchase error:', err);
      alert('Failed to process purchase. Please try again.');
      setProcessingPackageId(null);
    }
  };

  if (!isOpen) return null;

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Success!</h3>
          <p className="text-gray-600 mb-4">
            {purchasedCredits} credits have been added to your account
          </p>
          <div className="flex items-center justify-center gap-2 text-amber-600 font-bold text-lg">
            <Coins className="w-5 h-5" />
            <span>New Balance: {balance}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Purchase Credits</h2>
            <p className="text-sm text-gray-600 mt-1">
              Current Balance: <span className="font-bold text-amber-600">{balance} credits</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No credit packages available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {packages.map((pkg, index) => (
                <div
                  key={pkg.id}
                  className={`relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border-2 transition-all hover:shadow-lg ${
                    index === 1
                      ? 'border-blue-500 shadow-md'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {index === 1 && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>POPULAR</span>
                    </div>
                  )}
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-bold text-gray-800 mb-2">{pkg.name}</h3>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Coins className="w-6 h-6 text-amber-500" />
                      <span className="text-3xl font-bold text-gray-900">{pkg.credits}</span>
                      <span className="text-gray-600">credits</span>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">
                      ₹{pkg.price_inr}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      ${pkg.price_usd} USD
                    </div>
                  </div>
                  <div className="text-center text-sm text-gray-600 mb-4">
                    <span className="font-semibold">{Math.floor(pkg.credits / 10)}</span> generations
                  </div>
                  <button
                    onClick={() => handlePurchase(pkg)}
                    disabled={processingPackageId !== null}
                    className={`w-full py-3 rounded-lg font-semibold transition-all ${
                      index === 1
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-md'
                        : 'bg-gray-800 text-white hover:bg-gray-900'
                    } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                  >
                    {processingPackageId === pkg.id ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <span>Buy Now</span>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-start gap-2 text-xs text-gray-600">
            <span className="font-semibold">Note:</span>
            <span>Each headshot generation costs 10 credits. Credits never expire and can be used anytime.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
