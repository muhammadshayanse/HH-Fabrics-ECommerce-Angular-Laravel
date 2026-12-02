import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { COMMERCE } from '../../../core/config/commerce';
import { SITE } from '../../../core/config/site';
import { OrderService } from '../../../core/services/order';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { RsCurrency } from '../../../shared/pipes/rs-currency';

@Component({
  selector: 'app-order-success',
  imports: [RouterLink, EmptyState, RsCurrency],
  templateUrl: './order-success.html',
})
export class OrderSuccess {
  private orders = inject(OrderService);
  no = toSignal(inject(ActivatedRoute).paramMap.pipe(map(p => p.get('no') ?? '')), { initialValue: '' });
  order = computed(() => this.orders.get(this.no()));
  eta = computed(() => { const o = this.order(); return o ? COMMERCE.eta[o.delivery] : ''; });
  payLabel = computed(() => {
    const o = this.order();
    return o ? (COMMERCE.payments.find(p => p.key === o.payment)?.label ?? '') : '';
  });
  waLink = computed(() =>
    'https://wa.me/' + SITE.whatsappNumber + '?text=' +
    encodeURIComponent(`Hello HH fabrics, I placed order ${this.no()}.`));
}
