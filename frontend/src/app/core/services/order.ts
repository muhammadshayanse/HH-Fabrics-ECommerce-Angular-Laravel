import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, firstValueFrom, tap } from 'rxjs';
import { API } from './catalog';
import { AuthService } from './auth';
import { NotificationService } from './notifications';
import { Order, OrderInput } from '../models/order';

const KEY = 'hh_orders';
const digits = (s: string) => (s ?? '').replace(/\D/g, '').slice(-10);

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private notif = inject(NotificationService);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  orders = signal<Order[]>(this.read());

  constructor() {
    // Login hone par server se apne orders le aao
    effect(() => {
      const u = this.auth.user();
      if (!this.browser || !u) return;
      this.http.get<Order[]>(`${API.base}/orders`).subscribe({
        next: list => {
          const have = new Set(list.map(o => o.orderNo));
          this.save([...list, ...this.orders().filter(o => !have.has(o.orderNo))]);
        },
        error: () => { /* token nahi ya network band: local cache se kaam chalega */ },
      });
    });
  }

  /** Login user ke orders (userId ya phone number match). */
  mine = computed(() => {
    const u = this.auth.user();
    if (!u) return [];
    return this.orders().filter(o => o.userId === u.id || (!o.userId && digits(o.phone) === digits(u.phone)));
  });

  place(input: OrderInput): Observable<Order> {
    return this.http.post<Order>(`${API.base}/orders`, input).pipe(tap(o => { this.save([o, ...this.orders()]); this.notif.track(o.orderNo, input.phone); }));
  }

  /** Return / exchange request. Error message ya null (kamyabi). Server 7-din ka rule khud check karta hai. */
  async requestReturn(no: string, r: { type: 'exchange' | 'return'; reason: string; note: string }): Promise<string | null> {
    try {
      const res = await firstValueFrom(this.http.post<{ type: 'exchange' | 'return'; reason: string; note?: string; createdAt: string }>(
        `${API.base}/orders/${encodeURIComponent(no)}/return`,
        { type: r.type, reason: r.reason, details: r.note, confirmUncut: true }));
      this.patch(no, { returnRequest: { type: res.type, reason: res.reason, note: res.note ?? '', createdAt: res.createdAt } });
      return null;
    } catch (e) {
      if (e instanceof HttpErrorResponse) {
        if (e.status === 0) return 'Cannot reach the server. Please try again.';
        const errs = e.error?.errors;
        if (errs) { const first = Object.values(errs)[0] as string[] | undefined; if (first?.[0]) return first[0]; }
        if (e.error?.message) return String(e.error.message);
      }
      return 'Something went wrong. Please try again.';
    }
  }

  get(no: string): Order | null { return this.orders().find(o => o.orderNo === no) ?? null; }

  patch(no: string, p: Partial<Order>) { this.save(this.orders().map(o => (o.orderNo === no ? { ...o, ...p } : o))); }

  private read(): Order[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
  }
  private save(l: Order[]) {
    const list = l.slice(0, 50);
    this.orders.set(list);
    if (this.browser) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage band */ } }
  }
}