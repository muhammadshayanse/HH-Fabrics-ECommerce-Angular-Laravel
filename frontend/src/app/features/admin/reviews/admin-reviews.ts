import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminAfterSales } from '../../../core/services/admin-aftersales';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { fdate } from '../shared/admin-format';

@Component({
  selector: 'app-admin-reviews',
  imports: [RouterLink, AdminPageHeader, AdminTabs],
  template: `
<app-admin-page-header title="Review moderation" eyebrow="After-sales" subtitle="Nothing is public until you approve it. Only verified purchasers can be published." />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
<app-admin-tabs [tabs]="tabs" [(value)]="tab" />

<div class="flex flex-col gap-gutter-lg">
  @for (r of list(); track r.id) {
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
      <div class="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <span class="font-label text-label-lg">{{ r.product }}</span>
          <span class="block font-body text-body-sm text-light-on-surface-variant">{{ r.customer }} &middot; {{ fdate(r.createdAt) }}</span>
        </div>
        <span class="font-label text-label-lg text-taupe-gold tracking-widest" [attr.aria-label]="r.rating + ' out of 5'">{{ stars(r.rating) }}</span>
      </div>
      <p class="font-body text-body-md mt-gutter-sm">{{ r.text }}</p>
      <div class="mt-gutter-sm">
        @if (r.verified) {
          <span class="px-2 py-0.5 rounded-sm bg-success/20 text-success font-label text-label-sm uppercase">Verified purchase</span>
          <a [routerLink]="['/admin/orders', r.orderId]" class="ml-gutter-sm font-body text-body-sm underline">{{ r.orderId }}</a>
        } @else {
          <span class="px-2 py-0.5 rounded-sm bg-error/15 text-error font-label text-label-sm uppercase">Not a verified purchase</span>
        }
      </div>
      <div class="flex gap-gutter-sm mt-gutter-md">
        @if (r.status !== 'approved') {
          <button type="button" (click)="act(r.id, 'approved')" [disabled]="!r.verified" class="px-gutter-lg h-10 rounded-sm bg-success text-on-success font-label text-label-md disabled:opacity-40">Approve</button>
        }
        @if (r.status !== 'rejected') {
          <button type="button" (click)="act(r.id, 'rejected')" class="px-gutter-lg h-10 rounded-sm border border-error text-error font-label text-label-md">{{ r.status === 'approved' ? 'Unpublish' : 'Reject' }}</button>
        }
      </div>
    </section>
  } @empty {
    <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">No reviews here.</p>
  }
</div>`,
})
export class AdminReviews {
  svc = inject(AdminAfterSales);
  fdate = fdate;
  tabs: AdminTab[] = [{ key: 'pending', label: 'Pending' }, { key: 'approved', label: 'Approved' }, { key: 'rejected', label: 'Rejected' }];
  tab = signal('pending');
  notice = signal(''); isError = signal(false);

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.svc.load().then(() => { if (this.svc.error()) { this.isError.set(true); this.notice.set(this.svc.error()); } });
    }
  }
  list = computed(() => this.svc.reviews().filter(r => r.status === this.tab()));
  stars(n: number) { return '★'.repeat(n) + '☆'.repeat(5 - n); }

  async act(id: number, status: 'approved' | 'rejected') {
    const err = await this.svc.moderate(id, status);
    this.isError.set(!!err);
    this.notice.set(err ?? (status === 'approved' ? 'Review published.' : 'Review rejected.'));
  }
}