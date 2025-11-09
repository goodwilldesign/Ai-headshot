import { supabase } from './supabase';
import { addCredits } from './credits';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface RazorpayOrderData {
  orderId: string;
  amount: number;
  currency: string;
  packageId: string;
  creditsToAdd: number;
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function createRazorpayOrder(
  packageId: string,
  amount: number,
  currency: string,
  creditsToAdd: number
): Promise<RazorpayOrderData | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('User must be authenticated');
    }

    const orderId = `order_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const { error } = await supabase
      .from('payment_orders')
      .insert([{
        user_id: user.id,
        razorpay_order_id: orderId,
        package_id: packageId,
        amount,
        currency,
        status: 'pending',
        credits_to_add: creditsToAdd,
      }]);

    if (error) {
      console.error('Error creating payment order:', error);
      throw new Error(`Failed to create payment order: ${error.message}`);
    }

    return {
      orderId,
      amount,
      currency,
      packageId,
      creditsToAdd,
    };
  } catch (err) {
    console.error('Create Razorpay order error:', err);
    return null;
  }
}

export async function updatePaymentOrder(
  orderId: string,
  paymentId: string,
  signature: string,
  status: 'completed' | 'failed'
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('payment_orders')
      .update({
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
        status,
      })
      .eq('razorpay_order_id', orderId);

    if (error) {
      console.error('Error updating payment order:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Update payment order error:', err);
    return false;
  }
}

export async function handlePaymentSuccess(
  response: RazorpayPaymentResponse,
  creditsToAdd: number,
  packageName: string
): Promise<{ success: boolean; newBalance?: number; error?: string }> {
  try {
    await updatePaymentOrder(
      response.razorpay_order_id,
      response.razorpay_payment_id,
      response.razorpay_signature,
      'completed'
    );

    const result = await addCredits(
      creditsToAdd,
      `Purchased ${packageName} - ${creditsToAdd} credits`,
      response.razorpay_payment_id
    );

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, newBalance: result.newBalance };
  } catch (err) {
    console.error('Handle payment success error:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to process payment'
    };
  }
}

export async function handlePaymentFailure(
  orderId: string,
  paymentId?: string
): Promise<void> {
  try {
    await updatePaymentOrder(
      orderId,
      paymentId || '',
      '',
      'failed'
    );
  } catch (err) {
    console.error('Handle payment failure error:', err);
  }
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayPaymentResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

export function openRazorpayCheckout(options: RazorpayOptions): void {
  if (!window.Razorpay) {
    console.error('Razorpay SDK not loaded');
    return;
  }

  const razorpay = new window.Razorpay(options);
  razorpay.open();
}
