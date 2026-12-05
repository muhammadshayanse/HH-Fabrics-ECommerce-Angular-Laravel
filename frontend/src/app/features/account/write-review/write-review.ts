import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order';
import { ReviewService } from '../../../core/services/review';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-write-review',
  imports: [RouterLink],
  template: `
<div class="max-w-[780px] flex flex-col gap-gutter-xl">
  <div class="flex flex-col gap-gutter-xs">
    <a [routerLink]="['/account/orders', no]" class="font-label text-label-md text-light-secondary hover:underline flex items-center gap-1">
      <span class="material-symbols-outlined text-title-md">arrow_back</span>
      <span>Back to Order #{{ no }}</span>
    </a>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">Write a Review</h1>
  </div>

  @if (!line()) {
    <p class="font-body text-body-md">We could not find this item in your order.</p>
  } @else if (order()!.status !== 'delivered') {
    <p class="font-body text-body-md">You can review this fabric once your order is delivered.</p>
  } @else if (reviews.has(no, slug)) {
    <p class="font-body text-body-md">Thank you, your review for this fabric was already saved.</p>
  } @else {
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex items-center gap-gutter-md">
      <div class="w-16 h-20 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary shrink-0">
        <span class="material-symbols-outlined">texture</span>
      </div>
      <div class="flex flex-col">
        <span class="font-label text-label-sm uppercase text-light-secondary">Verified Purchase</span>
        <span class="font-headline text-title-lg text-light-on-surface">{{ line()!.name }} &mdash; {{ line()!.color }}</span>
        <span class="font-body text-body-sm text-light-on-surface-variant">{{ line()!.length === 'double' ? 'Double Suit (9 m)' : 'Single Suit (4.5 m)' }} &middot; Order #{{ no }}</span>
      </div>
    </div>

    <form (submit)="submit($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-md">
      <div class="flex flex-col gap-1">
        <span class="font-label text-body-sm text-light-on-surface">Overall Rating</span>
        <div class="flex items-center gap-1 text-taupe-gold" role="radiogroup" aria-label="Rating">
          @for (n of stars; track n) {
            <button type="button" (click)="rating.set(n)" [attr.aria-label]="n + ' star'" [attr.aria-checked]="n === rating()" role="radio" class="w-11 h-11 inline-flex items-center justify-center">
              <span class="material-symbols-outlined text-headline-md" [style.font-variation-settings]="fill(n)">star</span>
            </button>
          }
        </div>
      </div>

      <label class="flex flex-col gap-1">
        <span class="font-label text-body-sm text-light-on-surface">Review Title</span>
        <input name="title" type="text" maxlength="80" placeholder="e.g. Crisp fall and true shade" class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md">
      </label>

      <label class="flex flex-col gap-1">
        <span class="font-label text-body-sm text-light-on-surface">Your Experience</span>
        <textarea name="text" rows="4" required placeholder="Tell us about the fabric, drape and colour" class="p-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md"></textarea>
      </label>

      <button type="submit" class="self-start min-h-[48px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary border border-taupe-gold/70 font-label text-label-lg hover:bg-light-primary-container">
        Submit Review
      </button>
    </form>
  }
</div>
  `,
})
export class WriteReview {
  private orders = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);
  reviews = inject(ReviewService);
  private p = inject(ActivatedRoute).snapshot.paramMap;
  no = this.p.get('no') ?? '';
  slug = this.p.get('slug') ?? '';
  stars = [1, 2, 3, 4, 5];
  rating = signal(5);

  order = computed(() => this.orders.orders().find(o => o.orderNo === this.no) ?? null);
  line = computed(() => this.order()?.lines.find(l => l.productSlug === this.slug) ?? null);

  fill(n: number) { return n <= this.rating() ? "'FILL' 1" : "'FILL' 0"; }
  busy = false;
  async submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity() || this.busy) return;
    const d = new FormData(f);
    this.busy = true;
    const err = await this.reviews.add(this.no, this.slug, this.rating(), String(d.get('text') ?? '').trim(), String(d.get('title') ?? '').trim());
    this.busy = false;
    if (err) { this.toast.error(err); return; }
    this.toast.success('Thank you. Your review has been submitted for moderation.');
    this.router.navigate(['/account/orders', this.no]);
  }
}