import { DeliveryKey, PaymentKey } from '../models/order';

export const COMMERCE = {
  freeDeliveryAbove: 6000,
  fees: { standard: 250, express: 450 } as Record<DeliveryKey, number>,
  eta: { standard: '3 to 5 working days', express: '1 to 2 working days' } as Record<DeliveryKey, string>,
  cities: ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
           'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Other'],
  payments: [
    { key: 'cod', label: 'Cash on Delivery', hint: 'Pay cash when the parcel arrives', icon: 'payments' },
    { key: 'easypaisa', label: 'Easypaisa', hint: 'Instant mobile wallet transfer', icon: 'smartphone' },
    { key: 'jazzcash', label: 'JazzCash', hint: 'Mobile account or MPIN account', icon: 'account_balance_wallet' },
    { key: 'ibft', label: 'Bank Transfer', hint: 'IBFT / Raast to HH fabrics account', icon: 'account_balance' },
  ] as { key: PaymentKey; label: string; hint: string; icon: string }[],
};

/** Standard is free above the threshold, express is always charged. */
export function deliveryFee(subtotal: number, key: DeliveryKey): number {
  if (subtotal <= 0) return 0;
  if (key === 'express') return COMMERCE.fees.express;
  return subtotal >= COMMERCE.freeDeliveryAbove ? 0 : COMMERCE.fees.standard;
}
