import { Component, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { WishlistService } from '../../../core/services/wishlist';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-wishlist',
  imports: [EmptyState, ProductCard],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Customer Account</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Wishlist</h1></div>
  @if (items().length === 0) {
    <app-empty-state icon="favorite" title="Your wishlist is empty" message="Tap the heart on any fabric to save it here." />
  } @else {
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
      @for (p of items(); track p.slug) {
        <div class="flex flex-col gap-gutter-xs">
          <app-product-card [product]="p" />
          <button type="button" (click)="wl.toggle(p.slug)" class="min-h-[44px] w-fit text-error font-label text-label-md underline underline-offset-4">Remove from wishlist</button>
        </div>
      }
    </div>
  }
</div>`,
})
export class Wishlist {
  wl = inject(WishlistService);
  private data = toSignal(inject(HttpClient).get<any>('/mock/products.json'), { initialValue: [] as any });
  items = computed(() => {
    const d = this.data();
    const all: any[] = Array.isArray(d) ? d : (d?.products ?? []);
    return all.filter(p => this.wl.slugs().includes(p.slug));
  });
  fmt(n: number) { return Number(n).toLocaleString('en-US'); }
}
