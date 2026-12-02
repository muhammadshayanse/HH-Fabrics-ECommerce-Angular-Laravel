import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { COMMERCE } from '../../../core/config/commerce';
import { CartLine } from '../../../core/models/catalog';
import { CartService } from '../../../core/services/cart';
import { CatalogService } from '../../../core/services/catalog';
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
  private toast = inject(ToastService);

  free = COMMERCE.freeDeliveryAbove;
  coupon = signal('');
  couponError = signal('');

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

  freeLeft = computed(() => Math.max(0, this.free - this.cart.subtotal()));
  progress = computed(() => Math.min(100, Math.round((this.cart.subtotal() / this.free) * 100)));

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
  applyCoupon() {
    // Real coupons come with the backend (Part B). Until then every code is rejected.
    this.couponError.set(this.coupon().trim() ? 'This coupon code is not valid.' : 'Enter a coupon code.');
  }
}
