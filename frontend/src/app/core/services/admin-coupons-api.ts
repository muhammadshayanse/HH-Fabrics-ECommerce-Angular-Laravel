import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';

export interface Coupon {
  id: number; code: string; type: 'percent' | 'fixed'; value: number; minOrder: number; maxDiscount: number;
  limit: number; used: number; expires: string; expired: boolean; active: boolean;
}
export interface CouponInput {
  code: string; type: 'percent' | 'fixed'; value: number; minOrder: number; maxDiscount: number; limit: number; expires: string;
}

// Coupons: asli backend API (admin token interceptor se lagta hai).
@Injectable({ providedIn: 'root' })
export class AdminCouponsApi {
  private http = inject(HttpClient);
  private seq = 0;

  loading = signal(false);
  error = signal('');
  coupons = signal<Coupon[]>([]);

  isExpired(c: Coupon) { return c.expired; }

  async load() {
    const n = ++this.seq;
    this.loading.set(true); this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<{ coupons: Coupon[] }>(`${API.base}/admin/coupons`));
      if (n === this.seq) this.coupons.set(r.coupons);
    } catch (e) { if (n === this.seq) this.error.set(apiError(e)); }
    finally { if (n === this.seq) this.loading.set(false); }
  }

  async addCoupon(c: CouponInput): Promise<string | null> {
    try {
      await firstValueFrom(this.http.post(`${API.base}/admin/coupons`, {
        code: c.code.trim().toUpperCase(), type: c.type, value: c.value, minOrder: c.minOrder,
        maxDiscount: c.maxDiscount, limit: c.limit, expires: c.expires || null,
      }));
      await this.load();
      return null;
    } catch (e) { return apiError(e); }
  }

  async toggleCoupon(id: number): Promise<string | null> {
    const c = this.coupons().find(x => x.id === id);
    if (!c) return 'Coupon not found.';
    try {
      const r = await firstValueFrom(this.http.post<Coupon>(`${API.base}/admin/coupons/${id}/active`, { active: !c.active }));
      this.coupons.update(l => l.map(x => (x.id === id ? r : x)));
      return null;
    } catch (e) { return apiError(e); }
  }

  async removeCoupon(id: number): Promise<string | null> {
    try {
      await firstValueFrom(this.http.delete(`${API.base}/admin/coupons/${id}`));
      this.coupons.update(l => l.filter(x => x.id !== id));
      return null;
    } catch (e) { return apiError(e); }
  }
}