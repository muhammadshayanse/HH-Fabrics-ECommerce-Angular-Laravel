import { Component, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CompareService, COMPARE_MAX } from '../../../core/services/compare';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-compare',
  imports: [RouterLink, EmptyState],
  template: `
<div class="max-w-[1200px] mx-auto px-page-margin lg:px-gutter-xl py-section flex flex-col gap-gutter-xl">
  <div class="flex flex-wrap items-end justify-between gap-gutter-md">
    <div>
      <span class="font-label text-label-sm uppercase text-light-secondary block">Side by side</span>
      <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">Compare Fabrics</h1>
    </div>
    @if (items().length > 0) {
      <button type="button" (click)="cmp.clear()" class="min-h-[44px] font-label text-label-md text-light-secondary underline underline-offset-4">Clear all</button>
    }
  </div>

  @if (items().length === 0) {
    <app-empty-state icon="compare_arrows" title="Nothing to compare yet" message="Tap Add to compare on up to 3 fabrics in the shop." />
    <a routerLink="/shop" class="self-start inline-flex items-center justify-center min-h-[48px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Browse fabrics</a>
  } @else {
    <p class="font-body text-body-sm text-light-on-surface-variant">Comparing {{ items().length }} of {{ max }} fabrics.</p>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
      @for (p of items(); track p.slug) {
        <article class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col">
          <a [routerLink]="['/product', p.slug]" class="relative aspect-square bg-light-surface-container-low block overflow-hidden">
            @if (p.variants[0]?.images?.[0]; as src) {
              <img [src]="src" [alt]="p.name" class="w-full h-full object-cover" loading="lazy">
            } @else {
              <div class="w-full h-full flex items-center justify-center" [style.background-color]="p.variants[0]?.hex" role="img" [attr.aria-label]="p.name">
                <span class="material-symbols-outlined text-[48px] text-white/30">texture</span>
              </div>
            }
          </a>
          <div class="p-gutter-lg flex flex-col gap-gutter-sm">
            <div>
              <span class="font-label text-label-sm uppercase text-light-on-surface-variant">{{ p.brand }}</span>
              <h2 class="font-headline text-title-lg text-light-on-surface">{{ p.name }}</h2>
            </div>
            <dl class="flex flex-col font-body text-body-md">
              <div class="flex justify-between gap-gutter-md py-2 border-b border-light-outline-variant">
                <dt class="text-light-on-surface-variant">Single suit (4.5 m)</dt><dd class="font-label tabular-nums">Rs. {{ fmt(p.pricePerSuit) }}</dd>
              </div>
              <div class="flex justify-between gap-gutter-md py-2 border-b border-light-outline-variant">
                <dt class="text-light-on-surface-variant">Double suit (9 m)</dt><dd class="font-label tabular-nums">Rs. {{ fmt(p.pricePerSuit * 2) }}</dd>
              </div>
              <div class="flex justify-between gap-gutter-md py-2 border-b border-light-outline-variant">
                <dt class="text-light-on-surface-variant">Composition</dt><dd class="text-right">{{ p.composition || 'To be confirmed' }}</dd>
              </div>
              <div class="flex justify-between gap-gutter-md py-2 border-b border-light-outline-variant">
                <dt class="text-light-on-surface-variant">Season</dt><dd class="text-right">{{ p.season || 'To be confirmed' }}</dd>
              </div>
              <div class="flex justify-between gap-gutter-md py-2 border-b border-light-outline-variant">
                <dt class="text-light-on-surface-variant">Width</dt><dd class="text-right">{{ p.width || 'To be confirmed' }}</dd>
              </div>
              <div class="flex justify-between items-center gap-gutter-md py-2 border-b border-light-outline-variant">
                <dt class="text-light-on-surface-variant">Colours</dt>
                <dd class="flex flex-wrap justify-end gap-1.5">
                  @for (v of p.variants; track v.id) {
                    <span class="w-5 h-5 rounded-full border border-light-outline-variant" [style.background-color]="v.hex" [attr.title]="v.color"></span>
                  }
                </dd>
              </div>
              <div class="flex justify-between gap-gutter-md py-2">
                <dt class="text-light-on-surface-variant">Availability</dt>
                <dd class="text-right" [class.text-error]="soldOut(p)">{{ soldOut(p) ? 'Out of stock' : 'In stock' }}</dd>
              </div>
            </dl>
            <div class="flex flex-col gap-gutter-xs pt-gutter-xs">
              <a [routerLink]="['/product', p.slug]" class="inline-flex items-center justify-center w-full min-h-[44px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Select shade</a>
              <button type="button" (click)="cmp.toggle(p.slug)" class="min-h-[44px] font-label text-label-md text-error underline underline-offset-4">Remove</button>
            </div>
          </div>
        </article>
      }
    </div>
  }
</div>`,
})
export class Compare {
  cmp = inject(CompareService);
  max = COMPARE_MAX;
  private data = toSignal(inject(HttpClient).get<any>('/mock/products.json'), { initialValue: [] as any });
  items = computed(() => {
    const d = this.data();
    const all: any[] = Array.isArray(d) ? d : (d?.products ?? []);
    return this.cmp.slugs().map(s => all.find(p => p.slug === s)).filter(Boolean);
  });
  fmt(n: number) { return Number(n).toLocaleString('en-US'); }
  soldOut(p: any) { return (p.variants ?? []).every((v: any) => v.stockSuits <= 0); }
}