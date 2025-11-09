import { useState, useRef, useEffect } from 'react';
import { LogOut, User, ChevronDown, Coins } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCredits } from '../contexts/CreditContext';
import { CreditPurchaseModal } from './CreditPurchaseModal';
import { supabase } from '../lib/supabase';

interface UserProfile {
  full_name: string;
  profile_image_url: string | null;
}

export function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, signOut } = useAuth();
  const { balance, loading } = useCredits();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    async function fetchUserProfile() {
      if (user) {
        const { data } = await supabase
          .from('user_profiles')
          .select('full_name, profile_image_url')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data) {
          setUserProfile(data);
        }
      }
    }

    fetchUserProfile();
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
  };

  const displayName = userProfile?.full_name || user?.email?.split('@')[0] || 'User';
  const userInitial = displayName.charAt(0).toUpperCase();

  const handleCreditClick = () => {
    setShowCreditModal(true);
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-2 px-2 py-1 bg-gradient-to-r from-amber-400 to-amber-500 rounded-md">
            <Coins className="w-4 h-4 text-white" />
            <span className="text-sm font-bold text-white">
              {loading ? '...' : balance}
            </span>
          </div>
          {userProfile?.profile_image_url ? (
            <img
              src={userProfile.profile_image_url}
              alt={displayName}
              className="w-8 h-8 rounded-full object-cover border-2 border-blue-500"
            />
          ) : (
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {userInitial}
            </div>
          )}
          <span className="hidden sm:block text-sm font-medium text-gray-700">{displayName}</span>
          <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-medium text-gray-900">{displayName}</p>
              <p className="text-xs text-gray-500 mt-0.5 truncate">{user?.email}</p>
            </div>

            <button
              onClick={handleCreditClick}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Coins className="w-4 h-4 text-amber-500" />
              <span>Buy Credits</span>
              <span className="ml-auto text-xs font-bold text-amber-600">{balance}</span>
            </button>

            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>

      <CreditPurchaseModal
        isOpen={showCreditModal}
        onClose={() => setShowCreditModal(false)}
      />
    </>
  );
}
