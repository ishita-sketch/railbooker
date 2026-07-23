import { apiClient } from './client';
import { PaymentOrder } from '../types';

export async function createPaymentOrder(bookingId: string, idempotencyKey: string): Promise<PaymentOrder> {
  const { data } = await apiClient.post<PaymentOrder>('/payments/order', { bookingId, idempotencyKey });
  return data;
}

export interface VerifyPaymentPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export async function verifyPayment(payload: VerifyPaymentPayload): Promise<void> {
  await apiClient.post('/payments/verify', payload);
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

/** Opens the Razorpay Checkout modal and resolves with the verification payload on success. */
export function openRazorpayCheckout(order: PaymentOrder, userEmail: string, userPhone: string): Promise<VerifyPaymentPayload> {
  return new Promise((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error('Payment SDK failed to load. Please check your internet connection and retry.'));
      return;
    }
    const rzp = new window.Razorpay({
      key: order.razorpayKeyId,
      amount: Math.round(order.amount * 100),
      currency: order.currency,
      name: 'RailBooker',
      description: `Ticket ${order.bookingPnr}`,
      order_id: order.razorpayOrderId,
      prefill: { email: userEmail, contact: userPhone },
      theme: { color: '#1d4ed8' },
      handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        resolve({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
      },
      modal: {
        ondismiss: () => reject(new Error('Payment cancelled')),
      },
    });
    rzp.open();
  });
}
