import { Component, inject } from '@angular/core';
import { AdminOps, LEAD_STATUSES, LeadStatus } from '../../../core/services/admin-ops';
import { AdminPageHeader } from '../shared/page-header';
import { fdate } from '../shared/admin-format';

@Component({
  selector: 'app-admin-wholesale',
  imports: [AdminPageHeader],
  template: `
<app-admin-page-header title="Wholesale inquiries" eyebrow="Support" [subtitle]="ops.newLeads() + ' new'" />

<div class="flex flex-col gap-gutter-lg">
  @for (l of ops.wholesale(); track l.id) {
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
      <div class="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <span class="font-label text-label-lg">{{ l.business }}</span>
          <p class="font-body text-body-sm text-light-on-surface-variant">{{ l.contact }} &middot; {{ l.phone }} &middot; {{ l.city }}</p>
        </div>
        <span class="font-body text-body-sm text-light-on-surface-variant">{{ fdate(l.createdAt) }}</span>
      </div>
      <p class="font-label text-label-md mt-gutter-md">{{ l.quantity }}</p>
      <p class="font-body text-body-md">{{ l.message }}</p>
      <div class="grid sm:grid-cols-3 gap-gutter-md mt-gutter-md">
        <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">Status</label>
          <select (change)="ops.patchLead(l.id, { status: $any($event.target).value })" class="w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md capitalize">
            @for (s of statuses; track s) { <option [value]="s" [selected]="s === l.status">{{ s }}</option> }
          </select></div>
        <div class="sm:col-span-2"><label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">Internal note</label>
          <input type="text" [value]="l.note" (change)="ops.patchLead(l.id, { note: $any($event.target).value })" placeholder="Rates sent, call back date, etc."
            class="w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></div>
      </div>
    </section>
  } @empty {
    <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">No inquiries yet.</p>
  }
</div>`,
})
export class AdminWholesale {
  ops = inject(AdminOps);
  fdate = fdate;
  statuses: LeadStatus[] = LEAD_STATUSES;
}