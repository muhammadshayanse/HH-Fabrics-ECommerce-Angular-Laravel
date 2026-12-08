import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { NotifyMe } from '../../../shared/components/notify-me/notify-me';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap, tap } from 'rxjs';
import { SITE } from '../../../core/config/site';
import { Product } from '../../../core/models/catalog';
import { CatalogService } from '../../../core/services/catalog';
import { CartService } from '../../../core/services/cart';
import { ToastService } from '../../../core/services/toast';
import { SeoService, SITE_URL } from '../../../core/services/seo';
import { Breadcrumb } from '../../../shared/components/breadcrumb/breadcrumb';
import { ColorSwatches } from '../../../shared/components/color-swatches/color-swatches';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { QuantityStepper } from '../../../shared/components/quantity-stepper/quantity-stepper';
import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { StatusChip } from '../../../shared/components/status-chip/status-chip';
import { RsCurrency } from '../../../shared/pipes/rs-currency';

interface Vm { state: 'loading' | 'ok' | 'missing' | 'error'; product: Product | null; related: Product[]; }
type Tab = 'desc' | 'details' | 'care' | 'delivery';

@Component({
  selector: 'app-product-detail',
  imports: [NotifyMe, RouterLink, Breadcrumb, ColorSwatches, EmptyState, ProductCard, QuantityStepper, Skeleton, StatusChip, RsCurrency],
  templateUrl: './product-detail.html',
})
export class ProductDetail {
  private route = inject(ActivatedRoute);
  private catalog = inject(CatalogService);
  private cart = inject(CartService);
  private toast = inject(ToastService);
  private seo = inject(SeoService);
  private seoCleanup = inject(DestroyRef).onDestroy(() => this.seo.jsonLd(null));

  sel = signal<number | null>(null);
  imgSel = signal(0);
  qty = signal(1);
  length = signal<'suit' | 'double'>('suit');
  tab = signal<Tab>('desc');

  lengths = [
    { key: 'suit' as const, label: '1 suit \u00B7 4.5 m' },
    { key: 'double' as const, label: 'Double suit \u00B7 9 m' },
  ];
  tabs: { key: Tab; label: string }[] = [
    { key: 'desc', label: 'Description' },
    { key: 'details', label: 'Fabric details' },
    { key: 'care', label: 'Care' },
    { key: 'delivery', label: 'Delivery & returns' },
  ];

  vm = toSignal(
    this.route.paramMap.pipe(
      map(p => p.get('slug') ?? ''),
      tap(() => { this.sel.set(null); this.imgSel.set(0); this.qty.set(1); this.length.set('suit'); this.tab.set('desc'); }),
      switchMap(slug => this.catalog.products().pipe(
        map((list): Vm => {
          const p = list.find(x => x.slug === slug) ?? null;
          if (!p) return { state: 'missing', product: null, related: [] };
          return { state: 'ok', product: p,
            related: list.filter(x => x.id !== p.id && x.categorySlug === p.categorySlug).slice(0, 4) };
        }),
        startWith({ state: 'loading', product: null, related: [] } as Vm),
        catchError(() => of({ state: 'error', product: null, related: [] } as Vm)),
      ))),
    { initialValue: { state: 'loading', product: null, related: [] } as Vm });

  index = computed(() => {
    const p = this.vm().product;
    if (!p) return 0;
    const s = this.sel();
    if (s !== null) return Math.min(s, p.variants.length - 1);
    const q = (this.route.snapshot.queryParamMap.get('color') ?? '').toLowerCase();
    const i = q ? p.variants.findIndex(v => v.color.toLowerCase() === q) : -1;
    return i >= 0 ? i : 0;
  });
  v = computed(() => { const p = this.vm().product; return p ? (p.variants[this.index()] ?? null) : null; });
  swatches = computed(() => (this.vm().product?.variants ?? []).map(x => ({ name: x.color, hex: x.hex })));

  // SEO: title, description, canonical, og:image aur JSON-LD (koi nakli rating nahi).
  private seoFx = effect(() => {
    const vm = this.vm();
    if (vm.state === 'ok' && vm.product) {
      const p = vm.product;
      const prices = p.variants.map(x => x.price).filter(n => n > 0);
      const lo = prices.length ? Math.min(...prices) : 0;
      const hi = prices.length ? Math.max(...prices) : 0;
      const abs = (u: string) => (u.startsWith('http') ? u : SITE_URL + (u.startsWith('/') ? '' : '/') + u);
      const images = p.variants.flatMap(x => x.images ?? []).filter(Boolean).slice(0, 5).map(abs);
      const inStock = p.variants.some(x => (x.stockSuits ?? 0) > 0);
      const path = '/product/' + p.slug;
      const n = p.variants.length;
      const desc = `${p.name}: unstitched men's suit fabric in ${n} colour${n === 1 ? '' : 's'}`
        + (lo ? `, from Rs. ${lo.toLocaleString('en-US')} per suit (4.5 m)` : '')
        + '. Cash on delivery available.';
      this.seo.set({ title: p.name, description: desc, path, image: images[0] ?? null, type: 'product' });
      this.seo.jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: p.name,
        image: images,
        brand: { '@type': 'Brand', name: 'HH Fabrics' },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'PKR',
          lowPrice: lo,
          highPrice: hi,
          offerCount: n,
          url: SITE_URL + path,
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
      });
    } else if (vm.state === 'missing') {
      this.seo.set({ title: 'Fabric not found', noindex: true });
      this.seo.jsonLd(null);
    }
  });

  mult = computed(() => (this.length() === 'double' ? 2 : 1));
  unitPrice = computed(() => (this.v()?.price ?? 0) * this.mult());
  maxQty = computed(() => Math.floor((this.v()?.stockSuits ?? 0) / this.mult()));
  canBuy = computed(() => this.maxQty() >= 1);
  qtyEff = computed(() => Math.min(this.qty(), Math.max(1, this.maxQty())));
  total = computed(() => this.unitPrice() * this.qtyEff());
  images = computed(() => this.v()?.images ?? []);

  waLink = computed(() => {
    const p = this.vm().product; const v = this.v();
    const label = this.length() === 'double' ? 'double suit (9 m)' : '1 suit (4.5 m)';
    const text = p && v ? `Hello HH fabrics, I want to order ${p.name} in ${v.color}, ${label}.` : 'Hello HH fabrics';
    return 'https://wa.me/' + SITE.whatsappNumber + '?text=' + encodeURIComponent(text);
  });

  pick(i: number) { this.sel.set(i); this.imgSel.set(0); this.qty.set(1); }
  setLength(k: 'suit' | 'double') { this.length.set(k); this.qty.set(1); }

  add() {
    const p = this.vm().product; const v = this.v();
    if (!p || !v || !this.canBuy()) return;
    this.cart.add({
      variantId: v.id, productSlug: p.slug, name: p.name, color: v.color,
      image: v.images?.[0] ?? '', price: this.unitPrice(), qty: this.qtyEff(), length: this.length(),
    });
    this.toast.success(`${p.name} (${v.color}) added to cart`);
  }
}
