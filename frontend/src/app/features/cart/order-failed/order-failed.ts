import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../core/config/site';
import { CartService } from '../../../core/services/cart';

@Component({
  selector: 'app-order-failed',
  imports: [RouterLink],
  templateUrl: './order-failed.html',
})
export class OrderFailed {
  cart = inject(CartService);
  waLink = computed(() => {
    const items = this.cart.lines()
      .map(l => `${l.name} - ${l.color} (${l.length === 'double' ? '9 m' : '4.5 m'}) x ${l.qty}`)
      .join(', ');
    const text = items ? `Hello HH fabrics, I want to order: ${items}.` : 'Hello HH fabrics, I want to place an order.';
    return 'https://wa.me/' + SITE.whatsappNumber + '?text=' + encodeURIComponent(text);
  });
}
