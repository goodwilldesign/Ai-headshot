import { supabase } from './supabase';

export interface UserProfile {
  user_id: string;
  full_name: string;
  profile_image_url: string | null;
  role: 'user' | 'admin' | 'super_admin';
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface AdminStats {
  totalUsers: number;
  totalRevenue: number;
  totalCreditsUsed: number;
  totalGenerations: number;
  activeUsers: number;
  newUsersToday: number;
}

export async function checkIsAdmin(): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.log('checkIsAdmin: No user authenticated');
      return false;
    }

    console.log('checkIsAdmin: Querying profile for user:', user.id);

    const { data, error } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('checkIsAdmin: Database error:', error);
      console.error('checkIsAdmin: Error details:', JSON.stringify(error, null, 2));
      return false;
    }

    if (!data) {
      console.log('checkIsAdmin: No profile found for user');
      console.log('checkIsAdmin: This might mean the user_profiles row does not exist or RLS is blocking access');
      return false;
    }

    console.log('checkIsAdmin: User role:', data.role);
    const isAdmin = data.role === 'admin' || data.role === 'super_admin';
    console.log('checkIsAdmin: Is admin?', isAdmin);
    return isAdmin;
  } catch (err) {
    console.error('Check admin error:', err);
    return false;
  }
}

export async function getUserRole(): Promise<string | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data) return null;

    return data.role;
  } catch (err) {
    console.error('Get user role error:', err);
    return null;
  }
}

export async function logAdminAction(
  actionType: string,
  resourceType: string,
  resourceId: string,
  description: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  try {
    await supabase.rpc('log_admin_action', {
      p_action_type: actionType,
      p_resource_type: resourceType,
      p_resource_id: resourceId,
      p_description: description,
      p_metadata: metadata || null,
    });
  } catch (err) {
    console.error('Log admin action error:', err);
  }
}

export async function getAllUsers(
  limit: number = 50,
  offset: number = 0,
  searchTerm?: string,
  roleFilter?: string
): Promise<{ users: UserProfile[]; total: number }> {
  try {
    console.log('getAllUsers called with:', { limit, offset, searchTerm, roleFilter });

    let query = supabase
      .from('user_profiles')
      .select('*', { count: 'exact' });

    if (searchTerm) {
      console.log('Applying search filter:', searchTerm);
      query = query.ilike('full_name', `%${searchTerm}%`);
    }

    if (roleFilter && roleFilter !== 'all') {
      console.log('Applying role filter:', roleFilter);
      query = query.eq('role', roleFilter);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Database error in getAllUsers:', error);
      throw error;
    }

    console.log('getAllUsers result:', {
      usersCount: data?.length,
      totalCount: count,
      users: data
    });

    return {
      users: data || [],
      total: count || 0,
    };
  } catch (err) {
    console.error('Get all users error:', err);
    throw err;
  }
}

export async function getUserDetails(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;

    return data;
  } catch (err) {
    console.error('Get user details error:', err);
    throw err;
  }
}

export async function updateUserCredits(
  userId: string,
  amount: number,
  description: string
): Promise<void> {
  try {
    const { data: creditData, error: creditError } = await supabase
      .from('user_credits')
      .select('balance')
      .eq('user_id', userId)
      .maybeSingle();

    if (creditError) throw creditError;

    const currentBalance = creditData?.balance || 0;
    const newBalance = currentBalance + amount;

    const { error: updateError } = await supabase
      .from('user_credits')
      .update({ balance: newBalance })
      .eq('user_id', userId);

    if (updateError) throw updateError;

    await supabase
      .from('credit_transactions')
      .insert([{
        user_id: userId,
        transaction_type: amount > 0 ? 'earned' : 'spent',
        amount,
        balance_after: newBalance,
        description,
      }]);

    await logAdminAction(
      'credit_adjustment',
      'user_credits',
      userId,
      `Adjusted credits by ${amount}. Reason: ${description}`,
      { amount, previous_balance: currentBalance, new_balance: newBalance }
    );
  } catch (err) {
    console.error('Update user credits error:', err);
    throw err;
  }
}

export async function updateUserStatus(
  userId: string,
  isActive: boolean
): Promise<void> {
  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({ is_active: isActive })
      .eq('user_id', userId);

    if (error) throw error;

    await logAdminAction(
      'user_status_change',
      'user_profile',
      userId,
      `Changed user status to ${isActive ? 'active' : 'inactive'}`,
      { is_active: isActive }
    );
  } catch (err) {
    console.error('Update user status error:', err);
    throw err;
  }
}

export async function getAdminStats(): Promise<AdminStats> {
  try {
    const { count: totalUsers } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true });

    const { data: revenueData } = await supabase
      .from('credit_transactions')
      .select('amount')
      .eq('transaction_type', 'purchased');

    const totalRevenue = revenueData?.reduce((sum, tx) => sum + (tx.amount || 0), 0) || 0;

    const { data: creditsData } = await supabase
      .from('credit_transactions')
      .select('amount')
      .eq('transaction_type', 'spent');

    const totalCreditsUsed = Math.abs(creditsData?.reduce((sum, tx) => sum + (tx.amount || 0), 0) || 0);

    const { count: totalGenerations } = await supabase
      .from('headshot_generations')
      .select('*', { count: 'exact', head: true });

    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const { count: activeUsers } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .gte('last_login_at', oneDayAgo.toISOString());

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count: newUsersToday } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString());

    return {
      totalUsers: totalUsers || 0,
      totalRevenue,
      totalCreditsUsed,
      totalGenerations: totalGenerations || 0,
      activeUsers: activeUsers || 0,
      newUsersToday: newUsersToday || 0,
    };
  } catch (err) {
    console.error('Get admin stats error:', err);
    throw err;
  }
}

export async function getSiteSetting(key: string): Promise<unknown> {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', key)
      .maybeSingle();

    if (error) throw error;

    return data?.value;
  } catch (err) {
    console.error('Get site setting error:', err);
    throw err;
  }
}

export async function updateSiteSetting(
  key: string,
  value: unknown,
  description?: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('site_settings')
      .update({
        value: value as never,
        updated_by: (await supabase.auth.getUser()).data.user?.id,
        updated_at: new Date().toISOString()
      })
      .eq('key', key);

    if (error) throw error;

    await logAdminAction(
      'setting_update',
      'site_settings',
      key,
      description || `Updated ${key} setting`,
      { key, value }
    );
  } catch (err) {
    console.error('Update site setting error:', err);
    throw err;
  }
}
