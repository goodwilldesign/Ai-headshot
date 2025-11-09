import { supabase } from './supabase';

export interface CreditBalance {
  balance: number;
  userId: string;
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  transaction_type: 'earned' | 'spent' | 'purchased';
  amount: number;
  balance_after: number;
  description: string;
  generation_id?: string;
  payment_id?: string;
  created_at: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price_inr: number;
  price_usd: number;
  display_order: number;
  is_active: boolean;
}

export async function getUserCreditBalance(): Promise<number> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('User must be authenticated');
    }

    const { data, error } = await supabase
      .from('user_credits')
      .select('balance')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching credit balance:', error);
      throw new Error(`Failed to fetch credit balance: ${error.message}`);
    }

    if (!data) {
      const { data: newCredit, error: createError } = await supabase
        .from('user_credits')
        .insert([{ user_id: user.id, balance: 50 }])
        .select('balance')
        .maybeSingle();

      if (createError) {
        console.error('Error creating credit record:', createError);
        throw new Error(`Failed to create credit record: ${createError.message}`);
      }

      return newCredit?.balance || 50;
    }

    return data.balance;
  } catch (err) {
    console.error('Get credit balance error:', err);
    throw err instanceof Error ? err : new Error('Failed to get credit balance');
  }
}

export async function checkSufficientCredits(requiredCredits: number): Promise<boolean> {
  try {
    const balance = await getUserCreditBalance();
    return balance >= requiredCredits;
  } catch (err) {
    console.error('Check sufficient credits error:', err);
    return false;
  }
}

export async function deductCredits(
  amount: number,
  description: string,
  generationId?: string
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, newBalance: 0, error: 'User must be authenticated' };
    }

    const currentBalance = await getUserCreditBalance();

    if (currentBalance < amount) {
      return {
        success: false,
        newBalance: currentBalance,
        error: 'Insufficient credits'
      };
    }

    const newBalance = currentBalance - amount;

    const { error: updateError } = await supabase
      .from('user_credits')
      .update({ balance: newBalance })
      .eq('user_id', user.id);

    if (updateError) {
      console.error('Error updating credit balance:', updateError);
      return {
        success: false,
        newBalance: currentBalance,
        error: `Failed to update balance: ${updateError.message}`
      };
    }

    const { error: txError } = await supabase
      .from('credit_transactions')
      .insert([{
        user_id: user.id,
        transaction_type: 'spent',
        amount: -amount,
        balance_after: newBalance,
        description,
        generation_id: generationId,
      }]);

    if (txError) {
      console.error('Error creating transaction record:', txError);
    }

    return { success: true, newBalance };
  } catch (err) {
    console.error('Deduct credits error:', err);
    return {
      success: false,
      newBalance: 0,
      error: err instanceof Error ? err.message : 'Failed to deduct credits'
    };
  }
}

export async function addCredits(
  amount: number,
  description: string,
  paymentId?: string
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, newBalance: 0, error: 'User must be authenticated' };
    }

    const currentBalance = await getUserCreditBalance();
    const newBalance = currentBalance + amount;

    const { error: updateError } = await supabase
      .from('user_credits')
      .update({ balance: newBalance })
      .eq('user_id', user.id);

    if (updateError) {
      console.error('Error updating credit balance:', updateError);
      return {
        success: false,
        newBalance: currentBalance,
        error: `Failed to update balance: ${updateError.message}`
      };
    }

    const { error: txError } = await supabase
      .from('credit_transactions')
      .insert([{
        user_id: user.id,
        transaction_type: 'purchased',
        amount,
        balance_after: newBalance,
        description,
        payment_id: paymentId,
      }]);

    if (txError) {
      console.error('Error creating transaction record:', txError);
    }

    return { success: true, newBalance };
  } catch (err) {
    console.error('Add credits error:', err);
    return {
      success: false,
      newBalance: 0,
      error: err instanceof Error ? err.message : 'Failed to add credits'
    };
  }
}

export async function getCreditTransactions(
  limit: number = 20,
  offset: number = 0
): Promise<CreditTransaction[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('User must be authenticated');
    }

    const { data, error } = await supabase
      .from('credit_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching transactions:', error);
      throw new Error(`Failed to fetch transactions: ${error.message}`);
    }

    return data || [];
  } catch (err) {
    console.error('Get credit transactions error:', err);
    throw err instanceof Error ? err : new Error('Failed to get credit transactions');
  }
}

export async function getAvailableCreditPackages(): Promise<CreditPackage[]> {
  try {
    const { data, error } = await supabase
      .from('credit_packages')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching credit packages:', error);
      throw new Error(`Failed to fetch credit packages: ${error.message}`);
    }

    return data || [];
  } catch (err) {
    console.error('Get credit packages error:', err);
    throw err instanceof Error ? err : new Error('Failed to get credit packages');
  }
}

export async function refundCredits(
  amount: number,
  description: string,
  generationId?: string
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, newBalance: 0, error: 'User must be authenticated' };
    }

    const currentBalance = await getUserCreditBalance();
    const newBalance = currentBalance + amount;

    const { error: updateError } = await supabase
      .from('user_credits')
      .update({ balance: newBalance })
      .eq('user_id', user.id);

    if (updateError) {
      console.error('Error updating credit balance:', updateError);
      return {
        success: false,
        newBalance: currentBalance,
        error: `Failed to update balance: ${updateError.message}`
      };
    }

    const { error: txError } = await supabase
      .from('credit_transactions')
      .insert([{
        user_id: user.id,
        transaction_type: 'earned',
        amount,
        balance_after: newBalance,
        description,
        generation_id: generationId,
      }]);

    if (txError) {
      console.error('Error creating transaction record:', txError);
    }

    return { success: true, newBalance };
  } catch (err) {
    console.error('Refund credits error:', err);
    return {
      success: false,
      newBalance: 0,
      error: err instanceof Error ? err.message : 'Failed to refund credits'
    };
  }
}
