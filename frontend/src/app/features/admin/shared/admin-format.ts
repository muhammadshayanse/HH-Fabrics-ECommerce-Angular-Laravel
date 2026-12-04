import { AdminOrderStatus } from '../../../core/mock/admin-mock';

export const ORDER_FLOW: AdminOrderStatus[] = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];
export const ALL_STATUSES: AdminOrderStatus[] = [...ORDER_FLOW, 'cancelled'];

export const rs = (n: number) => 'Rs. ' + Number(n).toLocaleString('en-US');
export const fdate = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const fdatetime = (s: string) =>
  new Date(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const METHOD_LABEL: Record<string, string> = {
  cod: 'Cash on Delivery', ibft: 'Bank Transfer (IBFT)', easypaisa: 'Easypaisa', jazzcash: 'JazzCash',
};
export const PAY_LABEL: Record<string, string> = {
  cod: 'Pay on delivery', awaiting: 'Awaiting verification', verified: 'Verified', failed: 'Failed',
};

export function statusClass(s: string): string {
  switch (s) {
    case 'placed': return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'confirmed': return 'bg-taupe-gold/30 text-light-primary';
    case 'packed': return 'bg-taupe-gold/50 text-light-primary';
    case 'shipped': return 'bg-light-primary text-light-on-primary';
    case 'delivered': return 'bg-success/20 text-success';
    case 'cancelled': return 'bg-error/15 text-error';
    default: return 'bg-light-surface-container text-light-on-surface';
  }
}
export function payClass(s: string): string {
  switch (s) {
    case 'verified': return 'bg-success/20 text-success';
    case 'awaiting': return 'bg-taupe-gold/30 text-light-primary';
    case 'failed': return 'bg-error/15 text-error';
    default: return 'bg-light-surface-container text-light-on-surface-variant';
  }
}