import { Component, inject, signal } from '@angular/core';
import { Address, AddressService } from '../../../core/services/address';
import { AuthService } from '../../../core/services/auth';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-addresses',
  imports: [EmptyState],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div class="flex items-end justify-between gap-gutter-md">
    <div><span class="font-label text-label-sm uppercase text-light-secondary block">Customer Account</span>
      <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Saved Addresses</h1></div>
    <button type="button" (click)="open(null)" class="inline-flex items-center gap-1 min-h-[48px] px-5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">
      <span class="material-symbols-outlined text-[20px]">add</span><span>Add New Address</span></button>
  </div>

  @if (addr.list().length === 0 && !form()) {
    <app-empty-state icon="location_on" title="No saved addresses" message="Add an address to make checkout faster." />
  }
  <div class="grid md:grid-cols-2 gap-gutter-lg">
    @for (a of addr.list(); track a.id) {
      <article class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1">
        <div class="flex items-center justify-between gap-gutter-sm">
          <span class="font-label text-label-md uppercase text-light-secondary">{{ a.label }} &middot; {{ a.city }}</span>
          @if (a.isDefault) { <span class="px-2 py-0.5 rounded-sm bg-success/10 text-success border border-success/30 font-label text-label-sm uppercase">Default</span> }
        </div>
        <span class="font-label text-label-lg">{{ a.fullName }}</span>
        <span class="font-body text-body-md text-light-on-surface-variant">{{ a.address }}</span>
        <span class="font-body text-body-md text-light-on-surface-variant tabular-nums">{{ a.phone }}</span>
        <div class="flex flex-wrap gap-gutter-md pt-gutter-sm font-label text-label-md">
          @if (!a.isDefault) { <button type="button" (click)="addr.setDefault(a.id)" class="min-h-[44px] text-light-secondary underline underline-offset-4">Set as Default</button> }
          <button type="button" (click)="open(a)" class="min-h-[44px] text-light-secondary underline underline-offset-4">Edit</button>
          <button type="button" (click)="addr.remove(a.id)" class="min-h-[44px] text-error underline underline-offset-4">Remove</button>
        </div>
      </article>
    }
  </div>

  @if (form()) {
    <form (submit)="save($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-lg">
      <h2 class="font-headline text-title-lg">{{ editing() ? 'Edit Address' : 'Add New Delivery Address' }}</h2>
      <div class="grid sm:grid-cols-2 gap-gutter-md">
        <input name="label" required placeholder="Address Label (e.g. Home)" [value]="form()!.label" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
        <input name="city" required placeholder="City" [value]="form()!.city" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
        <input name="fullName" required placeholder="Full Name" [value]="form()!.fullName" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
        <input name="phone" type="tel" required placeholder="Phone" [value]="form()!.phone" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
      </div>
      <input name="address" required placeholder="Full Street Address" [value]="form()!.address" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
      <div class="flex gap-gutter-md">
        <button type="submit" class="min-h-[48px] px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Save Address</button>
        <button type="button" (click)="form.set(null)" class="min-h-[48px] px-8 rounded-sm border border-light-outline font-label text-label-lg">Cancel</button>
      </div>
    </form>
  }
</div>`,
})
export class Addresses {
  addr = inject(AddressService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  form = signal<Address | null>(null);
  editing = signal(false);

  open(a: Address | null) {
    this.editing.set(!!a);
    this.form.set(a ?? { id: 0, label: '', fullName: this.auth.user()?.name ?? '', phone: this.auth.user()?.phone ?? '', city: '', address: '', isDefault: false });
  }
  save(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const v = { label: String(d.get('label')), city: String(d.get('city')), fullName: String(d.get('fullName')), phone: String(d.get('phone')), address: String(d.get('address')) };
    const cur = this.form();
    if (this.editing() && cur) this.addr.update(cur.id, v); else this.addr.add(v);
    this.form.set(null);
    this.toast.success('Address saved.');
  }
}
