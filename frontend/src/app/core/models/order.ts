import { CartLine } from './catalog';

export type PaymentKey = 'cod' | 'ibft' | 'easypaisa' | 'jazzcash';
export type DeliveryKey = 'standard' | 'express';

export interface OrderInput {
  fullName: string; phone: string; email?: string;
  city: string; address: string; postalCode?: string; notes?: string;
  payment: PaymentKey; delivery: DeliveryKey; lines: CartLine[];
}
export interface Order {
  orderNo: string; createdAt: string; status: 'placed';
  customerName: string; phone: string; email?: string;
  city: string; address: string; postalCode?: string; notes?: string;
  payment: PaymentKey; delivery: DeliveryKey; lines: CartLine[];
  subtotal: number; deliveryFee: number; total: number;
}
