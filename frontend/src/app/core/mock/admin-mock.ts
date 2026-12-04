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

const bt = (c: string, sku: string, q = 1, l: 'suit' | 'double' = 'suit') =>
  ({ name: 'Bristol Textured', sku, color: c, length: l, qty: q, price: l === 'double' ? 9700 : 4850 });
const fl = (c: string, sku: string, q = 1) => ({ name: 'Fantasy Latha', sku, color: c, length: 'suit' as const, qty: q, price: 4850 });
const fs = (c: string, sku: string, q = 1) => ({ name: 'Four Season', sku, color: c, length: 'suit' as const, qty: q, price: 4850 });

export const ADMIN_ORDERS: AdminOrder[] = [
  { id: 'HH-2026-0008', createdAt: '2026-12-03T09:12:00', customer: 'Ahmed Raza', phone: '0300-1234567', city: 'Karachi', address: 'House 12, Block 5, Gulshan-e-Iqbal',
    items: [bt('Black', 'BR-BLK-45', 2)], subtotal: 9700, deliveryFee: 0, total: 9700, delivery: 'standard', method: 'cod', paymentStatus: 'cod', status: 'placed' },
  { id: 'HH-2026-0007', createdAt: '2026-12-02T18:40:00', customer: 'Bilal Khan', phone: '0321-7654321', city: 'Lahore', address: 'Street 4, DHA Phase 5',
    items: [fl('Navy', 'FL-NVY-45')], subtotal: 4850, deliveryFee: 250, total: 5100, delivery: 'standard', method: 'easypaisa', paymentStatus: 'awaiting', status: 'placed' },
  { id: 'HH-2026-0006', createdAt: '2026-12-02T11:05:00', customer: 'Usman Ali', phone: '0333-9876543', city: 'Islamabad', address: 'F-10/3, Street 20',
    items: [fs('Navy', 'FS-NVY-45', 1), bt('Maroon', 'BR-MRN-45', 1)], subtotal: 9700, deliveryFee: 0, total: 9700, delivery: 'standard', method: 'ibft', paymentStatus: 'verified', status: 'confirmed' },
  { id: 'HH-2026-0005', createdAt: '2026-12-01T15:22:00', customer: 'Hamza Sheikh', phone: '0345-1112223', city: 'Karachi', address: 'Flat 8, Clifton Block 2',
    items: [bt('Mustard', 'BR-MST-45', 1, 'double')], subtotal: 9700, deliveryFee: 0, total: 9700, delivery: 'express', method: 'jazzcash', paymentStatus: 'verified', status: 'packed' },
  { id: 'HH-2026-0004', createdAt: '2026-11-30T10:10:00', customer: 'Faisal Mehmood', phone: '0302-4445556', city: 'Faisalabad', address: 'Peoples Colony No.1',
    items: [fl('Grey', 'FL-GRY-45', 1)], subtotal: 4850, deliveryFee: 250, total: 5100, delivery: 'standard', method: 'cod', paymentStatus: 'cod', status: 'shipped', courier: 'TCS', tracking: 'TCS-77120934' },
  { id: 'HH-2026-0003', createdAt: '2026-11-28T13:30:00', customer: 'Saad Iqbal', phone: '0312-8889990', city: 'Karachi', address: 'North Nazimabad Block H',
    items: [fs('Taupe', 'FS-TPE-45', 2)], subtotal: 9700, deliveryFee: 0, total: 9700, delivery: 'standard', method: 'cod', paymentStatus: 'cod', status: 'delivered', courier: 'Leopards', tracking: 'LP-5503221' },
  { id: 'HH-2026-0002', createdAt: '2026-11-26T17:45:00', customer: 'Talha Noor', phone: '0301-3332221', city: 'Multan', address: 'Gulgasht Colony',
    items: [bt('Navy', 'BR-NVY-45', 1)], subtotal: 4850, deliveryFee: 450, total: 5300, delivery: 'express', method: 'ibft', paymentStatus: 'failed', status: 'cancelled' },
  { id: 'HH-2026-0001', createdAt: '2026-11-24T12:00:00', customer: 'Danish Qureshi', phone: '0315-6667778', city: 'Karachi', address: 'PECHS Block 6',
    items: [fl('Black', 'FL-BLK-45', 1)], subtotal: 4850, deliveryFee: 250, total: 5100, delivery: 'standard', method: 'cod', paymentStatus: 'cod', status: 'delivered', courier: 'TCS', tracking: 'TCS-77001120' },
];

export const ADMIN_CUSTOMERS: AdminCustomer[] = [
  { id: 1, name: 'Ahmed Raza', phone: '0300-1234567', email: 'ahmed@example.com', city: 'Karachi', orders: 3, spent: 19400, joinedAt: '2026-10-02', blocked: false },
  { id: 2, name: 'Bilal Khan', phone: '0321-7654321', email: 'bilal@example.com', city: 'Lahore', orders: 1, spent: 5100, joinedAt: '2026-11-18', blocked: false },
  { id: 3, name: 'Usman Ali', phone: '0333-9876543', email: 'usman@example.com', city: 'Islamabad', orders: 2, spent: 14500, joinedAt: '2026-10-21', blocked: false },
  { id: 4, name: 'Hamza Sheikh', phone: '0345-1112223', email: 'hamza@example.com', city: 'Karachi', orders: 1, spent: 9700, joinedAt: '2026-11-25', blocked: false },
  { id: 5, name: 'Faisal Mehmood', phone: '0302-4445556', email: 'faisal@example.com', city: 'Faisalabad', orders: 1, spent: 5100, joinedAt: '2026-11-29', blocked: false },
  { id: 6, name: 'Talha Noor', phone: '0301-3332221', email: 'talha@example.com', city: 'Multan', orders: 1, spent: 0, joinedAt: '2026-11-26', blocked: true },
];