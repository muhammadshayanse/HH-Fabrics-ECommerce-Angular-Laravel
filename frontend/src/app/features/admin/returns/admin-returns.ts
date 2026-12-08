import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminAfterSales, AdminReturn, RETURN_WINDOW_DAYS } from '../../../core/services/admin-aftersales';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { fdate } from '../shared/admin-format';

@Component({
  selector: 'app-admin-returns',
  imports: [RouterLink, AdminPageHeader, AdminTabs],
  template: `
<app-admin-page-header title="Returns &amp; exchanges" eyebrow="After-sales" subtitle="Requests within 7 days of delivery. Fabric must be uncut and unopened." />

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
          <a [routerLink]="['/admin/orders', r.orderId]" class="font-label text-label-lg hover:underline">{{ r.orderId }}</a>
          <span class="ml-gutter-sm px-2 py-0.5 rounded-sm bg-light-secondary-container font-label text-label-sm uppercase">{{ r.type }}</span>
          <p class="font-body text-body-sm text-light-on-surface-variant mt-1">{{ r.customer }} &middot; {{ r.phone }}</p>
        </div>
        <div class="text-right font-body text-body-sm text-light-on-surface-variant">Delivered {{ r.deliveredAt ? fdate(r.deliveredAt) : '-' }}<br>Requested {{ fdate(r.requestedAt) }}</div>
      </div>
      <p class="font-label text-label-md mt-gutter-md">{{ r.reason }}</p>
      @if (r.customerNote) { <p class="font-body text-body-sm text-light-on-surface-variant">"{{ r.customerNote }}"</p> }

      @if (svc.inWindow(r)) {
        <p class="mt-gutter-sm font-label text-label-sm text-success">Within the {{ win }}-day window ({{ svc.daysAfter(r) }} days after delivery)</p>
      } @else {
        <p class="mt-gutter-sm font-label text-label-sm text-error">Outside the {{ win }}-day window ({{ svc.daysAfter(r) }} days after delivery). Rejecting is the normal outcome.</p>
      }

      @if (r.status === 'pending') {
        <div class="mt-gutter-md">
          <label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">Note to customer (required)</label>
          <input type="text" [value]="notes()[r.id] ?? ''" (input)="setNote(r.id, $any($event.target).value)" placeholder="e.g. Send the uncut fabric with the original packaging"
            class="w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
          <label class="flex items-center gap-gutter-sm mt-gutter-sm font-body text-body-sm">
            <input type="checkbox" [checked]="!!checks()[r.id]" (change)="setCheck(r.id, $any($event.target).checked)"> I confirmed the fabric is uncut and unopened</label>
          <div class="flex gap-gutter-sm mt-gutter-md">
            <button type="button" (click)="decide(r, 'approved')" class="px-gutter-lg h-10 rounded-sm bg-success text-on-success font-label text-label-md">Approve</button>
            <button type="button" (click)="decide(r, 'rejected')" class="px-gutter-lg h-10 rounded-sm border border-error text-error font-label text-label-md">Reject</button>
          </div>
        </div>
      } @else {
        <p class="mt-gutter-md font-body text-body-sm"><span class="font-label text-label-sm uppercase text-light-on-surface-variant">Admin note:</span> {{ r.adminNote }}</p>
        @if (r.status === 'approved') {
          <label class="flex items-center gap-gutter-sm mt-gutter-md font-body text-body-sm">
            <input type="checkbox" [checked]="!!restocks()[r.id]" (change)="setRestock(r.id, $any($event.target).checked)"> The fabric came back uncut: add it back to stock</label>
          <div class="flex gap-gutter-sm mt-gutter-md">
            <button type="button" (click)="complete(r, 'refunded')" class="px-gutter-md h-10 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">Mark refunded</button>
            <button type="button" (click)="complete(r, 'exchanged')" class="px-gutter-md h-10 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">Mark exchanged</button>
          </div>
        }
        @if (r.status === 'completed') {
          <p class="mt-gutter-sm font-label text-label-md text-success uppercase">{{ r.outcome }}@if (r.restocked) { <span class="normal-case text-light-on-surface-variant"> &middot; added back to stock</span> }</p>
        }
      }
    </section>
  } @empty {
    <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">No requests here.</p>
  }
</div>`,
})
export class AdminReturns {
  svc = inject(AdminAfterSales);
  fdate = fdate; win = RETURN_WINDOW_DAYS;
  tabs: AdminTab[] = [
    { key: 'pending', label: 'Pending' }, { key: 'approved', label: 'Approved' },
    { key: 'completed', label: 'Completed' }, { key: 'rejected', label: 'Rejected' },
  ];
  tab = signal('pending');
  notes = signal<Record<number, string>>({}); checks = signal<Record<number, boolean>>({});
  restocks = signal<Record<number, boolean>>({});
  notice = signal(''); isError = signal(false);

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.svc.load().then(() => { if (this.svc.error()) { this.isError.set(true); this.notice.set(this.svc.error()); } });
    }
  }
  list = computed(() => this.svc.returns().filter(r => r.status === this.tab()));
  async complete(r: AdminReturn, outcome: 'refunded' | 'exchanged') {
    const err = await this.svc.completeReturn(r.id, outcome, !!this.restocks()[r.id]);
    this.isError.set(!!err); this.notice.set(err ?? 'Request marked ' + outcome + '.');
  }
  setNote(id: number, v: string) { this.notes.update(m => ({ ...m, [id]: v })); }
  setCheck(id: number, v: boolean) { this.checks.update(m => ({ ...m, [id]: v })); }
  setRestock(id: number, v: boolean) { this.restocks.update(m => ({ ...m, [id]: v })); }

  async decide(r: AdminReturn, status: 'approved' | 'rejected') {
    if (status === 'approved' && !this.checks()[r.id]) { this.isError.set(true); this.notice.set('Confirm the fabric is uncut and unopened before approving.'); return; }
    const err = await this.svc.decideReturn(r.id, status, this.notes()[r.id] ?? '');
    this.isError.set(!!err);
    this.notice.set(err ?? (status === 'approved' ? 'Request approved.' : 'Request rejected.'));
  }
}