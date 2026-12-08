import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, firstValueFrom, map, of } from 'rxjs';
import { API, CatalogService } from '../../../core/services/catalog';
import { NAV_COLORS, SITE } from '../../../core/config/site';
import { Category, Product } from '../../../core/models/catalog';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { ToastService } from '../../../core/services/toast';
import { apiError } from '../../../core/services/admin-orders';

interface PublicBanner { id: number; title: string; subtitle: string; image: string; link: string; cta?: string; imageAlt?: string; }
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
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private joining = false;
  /** Pehla visible hero banner jis ki image set ho (Admin: Banners & homepage). */
  heroBanner = toSignal(
    this.http.get<PublicBanner[]>(`${API.base}/banners`, { params: { placement: 'home_hero' } }).pipe(
      map(l => l.find(b => !!b.image) ?? null),
      catchError(() => of(null))),
    { initialValue: null as PublicBanner | null });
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

  async subscribe(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (this.joining || !f.reportValidity()) return;
    const contact = String(new FormData(f).get('contact') ?? '').trim();
    this.joining = true;
    try {
      const r = await firstValueFrom(this.http.post<{ message: string }>(`${API.base}/newsletter`, { contact }));
      this.toast.success(r.message);
      f.reset();
    } catch (err) { this.toast.error(apiError(err)); }
    finally { this.joining = false; }
  }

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

