import { Component, inject, signal } from '@angular/core';
import { AdminSettingsApi, BLANK_SETTINGS, PayKey, PayMethod, SettingsState, StoreInfo, clone } from '../../../core/services/admin-settings-api';
import { AdminPageHeader } from '../shared/page-header';
import { rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-settings',
  imports: [AdminPageHeader],
  template: `
<app-admin-page-header title="Store settings" eyebrow="Configuration" subtitle="Store info, delivery charges, payment methods and notifications.">
  <button type="button" (click)="discard()" class="px-gutter-lg h-11 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Discard changes</button>
  <button type="button" (click)="save()" class="px-gutter-lg h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Save settings</button>
</app-admin-page-header>

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'" role="status">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}

<div class="grid lg:grid-cols-2 gap-gutter-lg">
  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
    <h2 class="font-headline text-title-lg">Storefront &amp; contact</h2>
    <div><label [class]="lbl">Store name</label><input type="text" [value]="d().store.name" (input)="setStore('name', $any($event.target).value)" [class]="inp"></div>
    <div><label [class]="lbl">Phone / WhatsApp</label><input type="tel" [value]="d().store.phone" (input)="setStore('phone', $any($event.target).value)" placeholder="To be confirmed by the owner" [class]="inp"></div>
    <div><label [class]="lbl">Support email</label><input type="email" [value]="d().store.email" (input)="setStore('email', $any($event.target).value)" placeholder="To be confirmed by the owner" [class]="inp"></div>
    <div><label [class]="lbl">Showroom address</label><textarea rows="2" [value]="d().store.address" (input)="setStore('address', $any($event.target).value)" class="w-full px-gutter-md py-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></textarea></div>
  </section>

  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
    <h2 class="font-headline text-title-lg">Delivery charges</h2>
    <div class="grid grid-cols-2 gap-gutter-sm">
      <div><label [class]="lbl">Standard (Rs.)</label><input type="number" min="0" [value]="d().delivery.standard" (input)="setDel('standard', +$any($event.target).value)" [class]="inp"></div>
      <div><label [class]="lbl">Express (Rs.)</label><input type="number" min="0" [value]="d().delivery.express" (input)="setDel('express', +$any($event.target).value)" [class]="inp"></div>
    </div>
    <div><label [class]="lbl">Free standard delivery above (Rs.)</label><input type="number" min="1" [value]="d().delivery.freeAbove" (input)="setDel('freeAbove', +$any($event.target).value)" [class]="inp"></div>
    <label class="flex items-start gap-gutter-sm font-body text-body-sm">
      <input type="checkbox" [checked]="d().delivery.expressFree" (change)="setExpressFree($any($event.target).checked)" class="w-5 h-5 mt-0.5">
      <span>Free-delivery limit also applies to express <span class="text-light-on-surface-variant">(owner has not confirmed this yet)</span></span>
    </label>
    <p class="font-body text-body-sm text-light-on-surface-variant">Orders above {{ rs(d().delivery.freeAbove) }} get free standard delivery. Below that, standard costs {{ rs(d().delivery.standard) }} and express {{ rs(d().delivery.express) }}.</p>
  </section>

  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
    <h2 class="font-headline text-title-lg">Payment methods</h2>
    <p class="font-body text-body-sm text-light-on-surface-variant">Manual methods need an account number and staff verification. A screenshot alone never marks an order as paid.</p>
    @for (m of d().payments; track m.key) {
      <div class="border border-light-outline-variant rounded-sm p-gutter-md flex flex-col gap-gutter-sm">
        <label class="flex items-center justify-between font-label text-label-md">
          <span>{{ m.label }}</span>
          <input type="checkbox" [checked]="m.enabled" (change)="setPay(m.key, { enabled: $any($event.target).checked })" class="w-5 h-5">
        </label>
        @if (m.manual) {
          <div class="grid sm:grid-cols-2 gap-gutter-sm">
            <div><label [class]="lbl">Account title</label><input type="text" [value]="m.accountTitle" (input)="setPay(m.key, { accountTitle: $any($event.target).value })" [class]="inp"></div>
            <div><label [class]="lbl">Account / IBAN / number</label><input type="text" [value]="m.accountNo" (input)="setPay(m.key, { accountNo: $any($event.target).value })" [class]="inp"></div>
          </div>
        }
      </div>
    }
  </section>

  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
    <h2 class="font-headline text-title-lg">Notifications</h2>
    @for (n of d().notifs; track n.key) {
      <label class="flex items-start justify-between gap-gutter-md font-body text-body-sm" [class.opacity-60]="n.locked">
        <span><span class="font-label text-label-md block">{{ n.label }}</span>@if (n.hint) { <span class="text-light-on-surface-variant">{{ n.hint }}</span> }</span>
        <input type="checkbox" [checked]="n.enabled" [disabled]="n.locked" (change)="setNotif(n.key, $any($event.target).checked)" class="w-5 h-5 mt-0.5 shrink-0">
      </label>
    }
    <div><label [class]="lbl">Low-stock limit (suits per colour)</label><input type="number" min="0" [value]="d().lowStockAt" (input)="setLow(+$any($event.target).value)" [class]="inp"></div>
  </section>
</div>`,
})
export class AdminSettings {
  private api = inject(AdminSettingsApi);
  rs = rs;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  lbl = 'font-label text-label-sm uppercase text-light-on-surface-variant block mb-1';
  d = signal<SettingsState>(clone(BLANK_SETTINGS));
  loaded = signal(false); saving = signal(false);
  notice = signal(''); isError = signal(false);

  constructor() { this.load(); }
  private async load() {
    const err = await this.api.load();
    const s = this.api.settings();
    if (err || !s) { this.isError.set(true); this.notice.set(err ?? 'Could not load settings.'); return; }
    this.d.set(clone(s)); this.loaded.set(true);
  }

  setStore(k: keyof StoreInfo, v: string) { this.d.update(s => ({ ...s, store: { ...s.store, [k]: v } })); }
  setDel(k: 'standard' | 'express' | 'freeAbove', v: number) { this.d.update(s => ({ ...s, delivery: { ...s.delivery, [k]: v } })); }
  setExpressFree(v: boolean) { this.d.update(s => ({ ...s, delivery: { ...s.delivery, expressFree: v } })); }
  setPay(key: PayKey, patch: Partial<PayMethod>) { this.d.update(s => ({ ...s, payments: s.payments.map(p => (p.key === key ? { ...p, ...patch } : p)) })); }
  setNotif(key: string, enabled: boolean) { this.d.update(s => ({ ...s, notifs: s.notifs.map(n => (n.key === key ? { ...n, enabled } : n)) })); }
  setLow(v: number) { this.d.update(s => ({ ...s, lowStockAt: v })); }

  async save() {
    this.saving.set(true);
    const err = await this.api.save(this.d());
    this.saving.set(false);
    const s = this.api.settings();
    if (!err && s) this.d.set(clone(s));
    this.isError.set(!!err); this.notice.set(err ?? 'Settings saved. Checkout and the public site use them now.');
  }
  discard() {
    const s = this.api.settings();
    if (s) this.d.set(clone(s));
    this.isError.set(false); this.notice.set('Changes discarded.');
  }
}