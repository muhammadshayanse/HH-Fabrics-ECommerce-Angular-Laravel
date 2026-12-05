import { Injectable, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { AuthService } from './auth';

export interface Review { orderNo: string; productSlug: string; rating: number; text: string; createdAt: string; status?: string; title?: string | null; }

// Customer ke apne reviews (admin approval ke baad hi public hote hain). Koi nakli review nahi.
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private uid = computed(() => this.auth.user()?.id ?? 0);
  list = signal<Review[]>([]);

  constructor() {
    effect(() => { const id = this.uid(); untracked(() => this.init(id)); });
  }

  private init(id: number) {
    if (!this.browser) return;
    if (API.mockAuth) { this.list.set(this.readLocal()); return; }
    if (!id) { this.list.set([]); return; }
    this.http.get<Review[]>(`${API.base}/reviews/mine`).subscribe({ next: l => this.list.set(l), error: () => {} });
  }

  has(orderNo: string, slug: string) { return this.list().some(r => r.orderNo === orderNo && r.productSlug === slug); }

  /** Error message ya null (kamyabi). */
  async add(orderNo: string, productSlug: string, rating: number, text: string, title = ''): Promise<string | null> {
    if (API.mockAuth) {
      const l = [...this.list(), { orderNo, productSlug, rating, text: title ? title + ' - ' + text : text, createdAt: new Date().toISOString() }];
      this.list.set(l);
      try { localStorage.setItem('hh_reviews', JSON.stringify(l)); } catch { /* ignore */ }
      return null;
    }
    try {
      const r = await firstValueFrom(this.http.post<Review>(`${API.base}/reviews`, { orderNo, productSlug, rating, title: title || null, text }));
      this.list.set([r, ...this.list()]);
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  private readLocal(): Review[] {
    try { return JSON.parse(localStorage.getItem('hh_reviews') ?? '[]'); } catch { return []; }
  }
  private errMsg(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'Cannot reach the server. Please try again.';
      if (e.status === 429) return 'Too many attempts. Please wait a minute and try again.';
      const errs = e.error?.errors;
      if (errs) { const first = Object.values(errs)[0] as string[] | undefined; if (first?.[0]) return first[0]; }
      if (e.error?.message) return String(e.error.message);
    }
    return 'Something went wrong. Please try again.';
  }
}