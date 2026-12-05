import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, delay, firstValueFrom, of, switchMap, tap, throwError, timer } from 'rxjs';
import { API } from './catalog';
import { AuthService } from './auth';
import { deliveryFee } from '../config/commerce';
import { Order, OrderInput } from '../models/order';

const KEY = 'hh_orders';
const digits = (s: string) => (s ?? '').replace(/\D/g, '').slice(-10);

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  orders = signal<Order[]>(this.read());

  constructor() {
    // Login hone par server se apne orders le aao (asli API mode mein)
    effect(() => {
      const u = this.auth.user();
      if (API.mockOrders || !this.browser || !u) return;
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
    if (!API.mockOrders) return this.http.post<Order>(`${API.base}/orders`, input).pipe(tap(o => this.save([o, ...this.orders()])));
    // "Order failed" page test: localStorage.setItem('hh_fail', '1')
    if (this.browser && localStorage.getItem('hh_fail') === '1') {
      return timer(600).pipe(switchMap(() => throwError(() => new Error('Simulated failure'))));
    }
    return of(this.build(input)).pipe(delay(700), tap(o => this.save([o, ...this.orders()])));
  }

  /** Return / exchange request. Error message ya null (kamyabi). Server 7-din ka rule khud check karta hai. */
  async requestReturn(no: string, r: { type: 'exchange' | 'return'; reason: string; note: string }): Promise<string | null> {
    if (API.mockOrders) { this.patch(no, { returnRequest: { ...r, createdAt: new Date().toISOString() } }); return null; }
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
    if (this.browser) localStorage.setItem(KEY, JSON.stringify(list));
  }
  // Sirf mock. Asli backend price, stock aur order number khud banata hai.
  private build(i: OrderInput): Order {
    const subtotal = i.lines.reduce((s, l) => s + l.price * l.qty, 0);
    const fee = deliveryFee(subtotal, i.delivery);
    const no = `HH-${new Date().getFullYear()}-${String(1001 + this.orders().length).padStart(4, '0')}`;
    return {
      orderNo: no, createdAt: new Date().toISOString(), status: 'placed', userId: this.auth.user()?.id,
      customerName: i.fullName, phone: i.phone, email: i.email,
      city: i.city, address: i.address, postalCode: i.postalCode, notes: i.notes,
      payment: i.payment, delivery: i.delivery, lines: i.lines,
      subtotal, deliveryFee: fee, total: subtotal + fee,
    };
  }
}
