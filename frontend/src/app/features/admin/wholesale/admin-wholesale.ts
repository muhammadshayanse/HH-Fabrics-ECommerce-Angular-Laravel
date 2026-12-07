import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AdminInboxApi, LEAD_STATUSES, LeadStatus } from '../../../core/services/admin-inbox-api';
import { AdminPageHeader } from '../shared/page-header';
import { fdate } from '../shared/admin-format';

@Component({
  selector: 'app-admin-wholesale',
  imports: [AdminPageHeader],
  template: `
<app-admin-page-header title="Wholesale inquiries" eyebrow="Support" [subtitle]="ops.newLeads() + ' new'" />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}

<div class="flex flex-col gap-gutter-lg">
  @for (l of ops.leads(); track l.id) {
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
      <div class="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <span class="font-label text-label-lg">{{ l.business }}</span>
          <p class="font-body text-body-sm text-light-on-surface-variant">{{ l.contact }} &middot; {{ l.phone }} &middot; {{ l.city }}@if (l.email) { &middot; {{ l.email }} }</p>
        </div>
        <span class="font-body text-body-sm text-light-on-surface-variant">{{ fdate(l.createdAt) }}</span>
      </div>
      @if (l.quantity) { <p class="font-label text-label-md mt-gutter-md">{{ l.quantity }}</p> }
      <p class="font-body text-body-md">{{ l.message }}</p>
      <div class="grid sm:grid-cols-3 gap-gutter-md mt-gutter-md">
        <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">Status</label>
          <select (change)="upd(l.id, { status: $any($event.target).value })" class="w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md capitalize">
            @for (s of statuses; track s) { <option [value]="s" [selected]="s === l.status">{{ s }}</option> }
          </select></div>
        <div class="sm:col-span-2"><label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">Internal note</label>
          <input type="text" [value]="l.note" (change)="upd(l.id, { note: $any($event.target).value })" placeholder="Rates sent, call back date, etc."
            class="w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></div>
      </div>
    </section>
  } @empty {
    <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">No inquiries yet.</p>
  }
</div>`,
})
export class AdminWholesale {
  ops = inject(AdminInboxApi);
  fdate = fdate;
  statuses: LeadStatus[] = LEAD_STATUSES;
  notice = signal(''); isError = signal(false);

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.ops.loadWholesale().then(() => { if (this.ops.error()) { this.isError.set(true); this.notice.set(this.ops.error()); } });
    }
  }

  async upd(id: number, patch: { status?: LeadStatus; note?: string }) {
    const err = await this.ops.updateLead(id, patch);
    this.isError.set(!!err);
    this.notice.set(err ?? 'Saved.');
  }
}