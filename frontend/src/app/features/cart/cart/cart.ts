import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { COMMERCE } from '../../../core/config/commerce';
import { CartLine } from '../../../core/models/catalog';
import { CartService } from '../../../core/services/cart';
import { CatalogService } from '../../../core/services/catalog';
import { Quote, QuoteService } from '../../../core/services/quote';
import { ToastService } from '../../../core/services/toast';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { QuantityStepper } from '../../../shared/components/quantity-stepper/quantity-stepper';
import { RsCurrency } from '../../../shared/pipes/rs-currency';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, EmptyState, QuantityStepper, RsCurrency],
  templateUrl: './cart.html',
})
export class Cart {
  cart = inject(CartService);
  private catalog = inject(CatalogService);
  private quotes = inject(QuoteService);
  private toast = inject(ToastService);

  free = COMMERCE.freeDeliveryAbove;
  coupon = signal(this.cart.couponCode());
  couponError = signal('');

  quote = signal<Quote | null>(null);
  quoteError = signal(false);
  private seq = 0;

  // Totals server se; jab tak nahi aate, cart ka apna subtotal dikhta hai.
  subtotal = computed(() => this.quote()?.subtotal ?? this.cart.subtotal());
  discount = computed(() => this.quote()?.discount ?? 0);
  total = computed(() => this.quote()?.total ?? this.cart.subtotal());
  unlocked = computed(() => { const q = this.quote(); return !!q && q.subtotal > 0 && q.deliveryFee === 0; });
  blocked = computed(() => { const q = this.quote(); return !q || !q.canCheckout; });

  // Stock per variant (in suits), so the stepper cannot go above what we have.
  stock = toSignal(
    this.catalog.products().pipe(
      map(list => {
        const m = new Map<number, number>();
        list.forEach(p => p.variants.forEach(v => m.set(v.id, v.stockSuits)));
        return m;
      }),
      catchError(() => of(new Map<number, number>()))),
    { initialValue: new Map<number, number>() });

  freeLeft = computed(() => Math.max(0, this.free - this.subtotal()));
  progress = computed(() => Math.min(100, Math.round((this.subtotal() / this.free) * 100)));

  constructor() {
    effect(() => {
      const lines = this.cart.lines();
      const code = this.cart.couponCode();
      untracked(() => { void this.refresh(lines, code); });
    });
  }

  private async refresh(lines: CartLine[], code: string) {
    const n = ++this.seq;
    if (lines.length === 0) { this.quote.set(null); return; }
    try {
      const q = await this.quotes.get(lines, 'standard', code);
      if (n !== this.seq) return;
      this.quote.set(q);
      this.quoteError.set(false);
      if (code && !q.coupon.valid) {
        this.couponError.set(q.coupon.message ?? 'This coupon is no longer valid.');
        this.coupon.set('');
        this.cart.setCoupon('');
      }
    } catch {
      if (n === this.seq) this.quoteError.set(true);
    }
  }

  lineTotal(l: CartLine) {
    return this.quote()?.lines.find(x => x.variantId === l.variantId && x.length === l.length)?.lineTotal ?? l.price * l.qty;
  }
  lineOk(l: CartLine) {
    const x = this.quote()?.lines.find(y => y.variantId === l.variantId && y.length === l.length);
    return !x || (x.available && x.inStock);
  }
  lengthLabel(l: CartLine) { return l.length === 'double' ? 'Double suit (9 m)' : '1 Suit (4.5 m)'; }
  maxFor(l: CartLine) {
    const s = this.stock().get(l.variantId);
    return s === undefined ? 99 : Math.max(1, Math.floor(s / (l.length === 'double' ? 2 : 1)));
  }
  setQty(l: CartLine, q: number) { this.cart.setQty(l.variantId, q, l.length); }
  remove(l: CartLine) {
    this.cart.remove(l.variantId, l.length);
    this.toast.show(`${l.name} (${l.color}) removed from cart`);
  }

  async applyCoupon() {
    const code = this.coupon().trim();
    this.couponError.set('');
    if (!code) { this.couponError.set('Enter a coupon code.'); return; }
    try {
      const q = await this.quotes.get(this.cart.lines(), 'standard', code);
      if (q.coupon.valid) {
        const applied = q.coupon.code ?? code;
        this.coupon.set(applied);
        this.cart.setCoupon(applied);
        this.toast.show('Coupon applied');
      } else {
        this.couponError.set(q.coupon.message ?? 'This coupon code is not valid.');
      }
    } catch {
      this.couponError.set('Could not check the coupon. Please try again.');
    }
  }
  removeCoupon() {
    this.cart.setCoupon('');
    this.coupon.set('');
    this.couponError.set('');
  }
}