import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { deliveryFee } from '../config/commerce';
import { CartLine } from '../models/catalog';

type Len = CartLine['length'];

@Injectable({ providedIn: 'root' })
export class CartService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  lines = signal<CartLine[]>(this.load());
  /** Lagaya hua coupon (server se valid hone ke baad). Checkout tak saath jata hai. */
  couponCode = signal<string>(this.loadCoupon());
  count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
  // Sirf fallback dikhane ke liye. Asli totals QuoteService (server) se aate hain.
  subtotal = computed(() => this.lines().reduce((s, l) => s + l.price * l.qty, 0));
  delivery = computed(() => deliveryFee(this.subtotal(), 'standard'));
  total = computed(() => this.subtotal() + this.delivery());

  add(line: CartLine) {
    const cur = this.lines();
    const i = cur.findIndex(x => x.variantId === line.variantId && x.length === line.length);
    this.lines.set(i >= 0
      ? cur.map((x, k) => (k === i ? { ...x, qty: x.qty + line.qty } : x))
      : [...cur, line]);
    this.save();
  }
  remove(variantId: number, length?: Len) {
    this.lines.set(this.lines().filter(l => !this.match(l, variantId, length)));
    this.save();
  }
  setQty(variantId: number, qty: number, length?: Len) {
    this.lines.set(this.lines().map(l =>
      this.match(l, variantId, length) ? { ...l, qty: Math.max(1, qty) } : l));
    this.save();
  }
  setCoupon(code: string) { this.couponCode.set(code.trim()); this.save(); }
  clear() { this.lines.set([]); this.couponCode.set(''); this.save(); }

  private match(l: CartLine, id: number, len?: Len) {
    return l.variantId === id && (len === undefined || l.length === len);
  }
  private load(): CartLine[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem('hh_cart') ?? '[]'); } catch { return []; }
  }
  private loadCoupon(): string {
    if (!this.browser) return '';
    try { return localStorage.getItem('hh_coupon') ?? ''; } catch { return ''; }
  }
  private save() {
    if (!this.browser) return;
    try {
      localStorage.setItem('hh_cart', JSON.stringify(this.lines()));
      localStorage.setItem('hh_coupon', this.couponCode());
    } catch { /* storage band */ }
  }
}