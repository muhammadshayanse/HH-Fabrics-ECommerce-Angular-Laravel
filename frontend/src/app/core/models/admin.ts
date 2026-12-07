export type AdminOrderStatus = 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
export type AdminPaymentStatus = 'cod' | 'awaiting' | 'verified' | 'failed';
export type AdminPaymentMethod = 'cod' | 'ibft' | 'easypaisa' | 'jazzcash';

export interface AdminOrderItem { name: string; sku: string; color: string; length: 'suit' | 'double'; qty: number; price: number; }
export interface AdminOrder {
  id: string; createdAt: string; customer: string; phone: string; city: string; address: string;
  items: AdminOrderItem[]; subtotal: number; deliveryFee: number; total: number;
  delivery: 'standard' | 'express'; method: AdminPaymentMethod; paymentStatus: AdminPaymentStatus;
  status: AdminOrderStatus; tracking?: string; courier?: string;
}
export interface AdminCustomer {
  id: number; name: string; phone: string; email: string; city: string;
  orders: number; spent: number; joinedAt: string; blocked: boolean;
}
