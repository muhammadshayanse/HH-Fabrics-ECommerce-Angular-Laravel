import { CartLine } from './catalog';

export type PaymentKey = 'cod' | 'ibft' | 'easypaisa' | 'jazzcash';
export type DeliveryKey = 'standard' | 'express';
export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderInput {
  fullName: string; phone: string; email?: string;
  city: string; address: string; postalCode?: string; notes?: string;
  payment: PaymentKey; delivery: DeliveryKey; lines: CartLine[];
}
export interface ReturnRequest { type: 'exchange' | 'return'; reason: string; note?: string; createdAt: string; }
export interface Order {
  orderNo: string; createdAt: string; status: OrderStatus; userId?: number;
  customerName: string; phone: string; email?: string;
  city: string; address: string; postalCode?: string; notes?: string;
  payment: PaymentKey; delivery: DeliveryKey; lines: CartLine[];
  subtotal: number; deliveryFee: number; total: number;
  deliveredAt?: string; returnRequest?: ReturnRequest;
}
