import { Component, effect, inject, input, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from '../../../core/services/catalog';
import { apiError } from '../../../core/services/admin-orders';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-notify-me',
  template: `
@if (done()) {
  <p class="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-md">
    Done. We will message you when this color is back in stock.
  </p>
} @else {
  <form (submit)="submit($event)" class="flex flex-col gap-gutter-xs">
    <label for="notify-contact" class="font-label text-label-md text-light-on-surface">Notify me when it is back</label>
    <div class="flex flex-col sm:flex-row gap-gutter-sm">
      <input id="notify-contact" type="text" [value]="contact()" (input)="contact.set($any($event.target).value)"
        placeholder="Email or WhatsApp number" aria-label="Email or WhatsApp number"
        class="flex-1 min-w-0 min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md focus:border-light-primary focus:ring-0">
      <button type="submit" [disabled]="busy()" class="min-h-[44px] px-6 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg disabled:opacity-50">Notify me</button>
    </div>
  </form>
}`,
})
export class NotifyMe {
  variantId = input.required<number>();
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  contact = signal(''); busy = signal(false); done = signal(false);

  constructor() {
    effect(() => { this.variantId(); this.done.set(false); this.contact.set(''); });
  }

  async submit(e: Event) {
    e.preventDefault();
    const c = this.contact().trim();
    if (this.busy()) return;
    if (c.length < 5) { this.toast.error('Enter your email or WhatsApp number.'); return; }
    this.busy.set(true);
    try {
      await firstValueFrom(this.http.post(`${API.base}/stock-notify`, { variant_id: this.variantId(), contact: c }));
      this.done.set(true);
    } catch (err) { this.toast.error(apiError(err)); }
    finally { this.busy.set(false); }
  }
}