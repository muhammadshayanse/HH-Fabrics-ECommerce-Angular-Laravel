import { Injectable, computed, signal } from '@angular/core';

export type ReturnStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type ReturnOutcome = 'refunded' | 'exchanged';
export interface AdminReturn {
  id: number; orderId: string; customer: string; phone: string; type: 'return' | 'exchange';
  reason: string; customerNote: string; deliveredAt: string; requestedAt: string;
  status: ReturnStatus; adminNote: string; outcome?: ReturnOutcome; decidedAt?: string;
}
export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export interface AdminReview {
  id: number; product: string; customer: string; orderId: string | null; verified: boolean;
  rating: number; text: string; createdAt: string; status: ReviewStatus;
}

export const RETURN_WINDOW_DAYS = 7;
export const daysBetween = (a: string, b: string) => Math.floor((new Date(b).getTime() - new Date(a).getTime()) / 86400000);

@Injectable({ providedIn: 'root' })
export class AdminAfterSales {
  returns = signal<AdminReturn[]>([
    { id: 1, orderId: 'HH-2026-0003', customer: 'Saad Iqbal', phone: '0312-8889990', type: 'return', reason: 'Color looks different from the photos',
      customerNote: 'The taupe is lighter than shown. Fabric is uncut.', deliveredAt: '2026-11-30', requestedAt: '2026-12-02', status: 'pending', adminNote: '' },
    { id: 2, orderId: 'HH-2026-0001', customer: 'Danish Qureshi', phone: '0315-6667778', type: 'exchange', reason: 'Ordered the wrong shade',
      customerNote: 'Would like Navy instead of Black.', deliveredAt: '2026-11-25', requestedAt: '2026-12-03', status: 'pending', adminNote: '' },
  ]);

  reviews = signal<AdminReview[]>([
    { id: 1, product: 'Four Season', customer: 'Saad Iqbal', orderId: 'HH-2026-0003', verified: true, rating: 5, text: 'Soft, comfortable and holds its shape after washing.', createdAt: '2026-12-02', status: 'pending' },
    { id: 2, product: 'Fantasy Latha', customer: 'Danish Qureshi', orderId: 'HH-2026-0001', verified: true, rating: 4, text: 'Good finish. Delivery was quick.', createdAt: '2026-12-01', status: 'pending' },
    { id: 3, product: 'Bristol Textured', customer: 'Guest user', orderId: null, verified: false, rating: 5, text: 'Best fabric ever, buy now!!!', createdAt: '2026-12-01', status: 'pending' },
  ]);

  pendingReturns = computed(() => this.returns().filter(r => r.status === 'pending').length);
  pendingReviews = computed(() => this.reviews().filter(r => r.status === 'pending').length);

  inWindow(r: AdminReturn) { return daysBetween(r.deliveredAt, r.requestedAt) <= RETURN_WINDOW_DAYS; }
  daysAfter(r: AdminReturn) { return daysBetween(r.deliveredAt, r.requestedAt); }

  decideReturn(id: number, status: 'approved' | 'rejected', note: string): string | null {
    if (!note.trim()) return status === 'approved' ? 'Write a note for approving (what the customer should do next).' : 'Write the reason for rejecting.';
    this.returns.update(l => l.map(r => (r.id === id ? { ...r, status, adminNote: note.trim(), decidedAt: new Date().toISOString() } : r)));
    return null;
  }
  completeReturn(id: number, outcome: ReturnOutcome) {
    this.returns.update(l => l.map(r => (r.id === id ? { ...r, status: 'completed', outcome } : r)));
  }

  moderate(id: number, status: 'approved' | 'rejected'): string | null {
    const r = this.reviews().find(x => x.id === id);
    if (status === 'approved' && r && !r.verified) return 'Only verified purchasers can be published. This review has no delivered order.';
    this.reviews.update(l => l.map(x => (x.id === id ? { ...x, status } : x)));
    return null;
  }
}