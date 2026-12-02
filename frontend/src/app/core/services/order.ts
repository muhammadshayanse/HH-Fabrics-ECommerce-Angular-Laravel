import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of, switchMap, tap, throwError, timer } from 'rxjs';
import { API } from './catalog';
import { deliveryFee } from '../config/commerce';
import { Order, OrderInput } from '../models/order';

const KEY = 'hh_orders';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));

  place(input: OrderInput): Observable<Order> {
    if (!API.useMock) return this.http.post<Order>(`${API.base}/orders`, input);
    // Test the "order failed" page: localStorage.setItem('hh_fail', '1')
    if (this.browser && localStorage.getItem('hh_fail') === '1') {
      return timer(600).pipe(switchMap(() => throwError(() => new Error('Simulated failure'))));
    }
    return of(this.build(input)).pipe(delay(700), tap(o => this.save(o)));
  }

  get(no: string): Order | null {
    return this.all().find(o => o.orderNo === no) ?? null;
  }

  private all(): Order[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
  }
  private save(o: Order) {
    if (this.browser) localStorage.setItem(KEY, JSON.stringify([o, ...this.all()].slice(0, 20)));
  }
  // Mock only. The real backend calculates prices, stock and order number itself.
  private build(i: OrderInput): Order {
    const subtotal = i.lines.reduce((s, l) => s + l.price * l.qty, 0);
    const fee = deliveryFee(subtotal, i.delivery);
    const no = `HH-${new Date().getFullYear()}-${String(1001 + this.all().length).padStart(4, '0')}`;
    return {
      orderNo: no, createdAt: new Date().toISOString(), status: 'placed',
      customerName: i.fullName, phone: i.phone, email: i.email,
      city: i.city, address: i.address, postalCode: i.postalCode, notes: i.notes,
      payment: i.payment, delivery: i.delivery, lines: i.lines,
      subtotal, deliveryFee: fee, total: subtotal + fee,
    };
  }
}
