import { Component, computed, inject } from '@angular/core';
import { AdminOps } from '../../../core/services/admin-ops';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CatalogService } from '../../../core/services/catalog';
import { NAV_COLORS, SITE } from '../../../core/config/site';
import { Category, Product } from '../../../core/models/catalog';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { Skeleton } from '../../../shared/components/skeleton/skeleton';

type Load<T> = { state: 'loading' | 'ok' | 'error'; data: T };

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard, Skeleton],
  templateUrl: './home.html',
})
export class Home {
  private catalog = inject(CatalogService);
  site = SITE;
  colors = NAV_COLORS;
  private ops = inject(AdminOps);
  /** Pehla visible hero banner jis ki image set ho (Admin: Banners & homepage). */
  heroBanner = computed(() => this.ops.banners().find(b => b.slot === 'hero' && b.active && !!b.image));
  wa = 'https://wa.me/' + SITE.whatsappNumber + '?text=' + encodeURIComponent('Hello HH fabrics, I need help choosing a fabric.');

  categories = toSignal(
    this.catalog.categories().pipe(
      map(d => ({ state: 'ok', data: d }) as Load<Category[]>),
      catchError(() => of({ state: 'error', data: [] } as Load<Category[]>))),
    { initialValue: { state: 'loading', data: [] } as Load<Category[]> });

  products = toSignal(
    this.catalog.products().pipe(
      map(d => ({ state: 'ok', data: d }) as Load<Product[]>),
      catchError(() => of({ state: 'error', data: [] } as Load<Product[]>))),
    { initialValue: { state: 'loading', data: [] } as Load<Product[]> });

  trust = [
    { icon: 'local_shipping', title: 'Free delivery', text: 'On orders above Rs. 6,000' },
    { icon: 'payments', title: 'Cash on delivery', text: 'Also IBFT, Easypaisa, JazzCash' },
    { icon: 'autorenew', title: '7-day exchange', text: 'Uncut and unopened fabric' },
    { icon: 'chat', title: 'WhatsApp support', text: 'Ask us before you order' },
  ];
  why = [
    { icon: 'straighten', title: 'Clear suit lengths', text: 'A suit is 4.5 m. A double suit is 9 m. The price shown is per suit.' },
    { icon: 'palette', title: 'Real stock, real colors', text: 'Every color you see is a variant with its own stock count.' },
    { icon: 'verified', title: 'Honest details', text: 'We list fabric details only after they are confirmed.' },
  ];
}

