import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';

export type ReturnStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type ReturnOutcome = 'refunded' | 'exchanged';
export interface AdminReturn {
  id: number; orderId: string; customer: string; phone: string; type: 'return' | 'exchange';
  reason: string; customerNote: string; deliveredAt: string | null; requestedAt: string;
  daysAfter: number | null; inWindow: boolean | null;
  status: ReturnStatus; adminNote: string; outcome?: ReturnOutcome | null; decidedAt?: string | null; restocked?: boolean;
}
export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export interface AdminReview {
  id: number; product: string; customer: string; orderId: string | null; verified: boolean;
  rating: number; title?: string | null; text: string; createdAt: string; status: ReviewStatus;
}

export const RETURN_WINDOW_DAYS = 7;

// Returns aur reviews: asli backend API (admin token interceptor se lagta hai).
@Injectable({ providedIn: 'root' })
export class AdminAfterSales {
  private http = inject(HttpClient);
  private seq = { ret: 0, rev: 0 };

  loading = signal(false);
  error = signal('');
  returns = signal<AdminReturn[]>([]);
  reviews = signal<AdminReview[]>([]);

  pendingReturns = computed(() => this.returns().filter(r => r.status === 'pending').length);
  pendingReviews = computed(() => this.reviews().filter(r => r.status === 'pending').length);

  inWindow(r: AdminReturn) { return r.inWindow === true; }
  daysAfter(r: AdminReturn) { return r.daysAfter ?? 0; }

  async loadReturns() {
    const n = ++this.seq.ret;
    try {
      const r = await firstValueFrom(this.http.get<{ returns: AdminReturn[] }>(`${API.base}/admin/returns`));
      if (n === this.seq.ret) this.returns.set(r.returns);
    } catch (e) { if (n === this.seq.ret) this.error.set(apiError(e)); }
  }
  async loadReviews() {
    const n = ++this.seq.rev;
    try {
      const r = await firstValueFrom(this.http.get<{ reviews: AdminReview[] }>(`${API.base}/admin/reviews`));
      if (n === this.seq.rev) this.reviews.set(r.reviews);
    } catch (e) { if (n === this.seq.rev) this.error.set(apiError(e)); }
  }
  async load() {
    this.loading.set(true); this.error.set('');
    await Promise.all([this.loadReturns(), this.loadReviews()]);
    this.loading.set(false);
  }

  async decideReturn(id: number, status: 'approved' | 'rejected', note: string): Promise<string | null> {
    if (!note.trim()) return status === 'approved' ? 'Write a note for approving (what the customer should do next).' : 'Write the reason for rejecting.';
    try {
      const r = await firstValueFrom(this.http.post<AdminReturn>(`${API.base}/admin/returns/${id}/decide`, { status, note: note.trim() }));
      this.returns.update(l => l.map(x => (x.id === id ? r : x)));
      return null;
    } catch (e) { await this.loadReturns(); return apiError(e); }
  }
  async completeReturn(id: number, outcome: ReturnOutcome, restock = false): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.post<AdminReturn>(`${API.base}/admin/returns/${id}/complete`, { outcome, restock }));
      this.returns.update(l => l.map(x => (x.id === id ? r : x)));
      return null;
    } catch (e) { await this.loadReturns(); return apiError(e); }
  }

  async moderate(id: number, status: 'approved' | 'rejected'): Promise<string | null> {
    const r = this.reviews().find(x => x.id === id);
    if (status === 'approved' && r && !r.verified) return 'Only verified purchasers can be published. This review has no delivered order.';
    try {
      const u = await firstValueFrom(this.http.post<AdminReview>(`${API.base}/admin/reviews/${id}/moderate`, { status }));
      this.reviews.update(l => l.map(x => (x.id === id ? u : x)));
      return null;
    } catch (e) { return apiError(e); }
  }
}