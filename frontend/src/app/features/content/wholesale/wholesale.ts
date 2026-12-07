import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from '../../../core/services/catalog';
import { apiError } from '../../../core/services/admin-orders';
import { SITE } from '../../../core/config/site';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-wholesale',
  template: `
<div class="max-w-[640px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">For shops and tailors</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Wholesale enquiry</h1></div>
  <p class="font-body text-body-md text-light-on-surface-variant">Buying in bulk? Tell us what you need and we will get back to you with options.</p>
  <a [href]="wa" target="_blank" rel="noopener" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Or message us on WhatsApp</a>
  <form (submit)="submit($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
    <input name="name" type="text" required placeholder="Your name *" aria-label="Your name" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="business" type="text" placeholder="Business name" aria-label="Business name" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="phone" type="tel" required placeholder="Phone number *" aria-label="Phone number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="city" type="text" required placeholder="City *" aria-label="City" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <textarea name="message" rows="4" required placeholder="What are you looking for? *" aria-label="What are you looking for?" class="px-4 py-3 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></textarea>
    <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Send</button>
  </form>
</div>`,
})
export class Wholesale {
  private toast = inject(ToastService);
  private http = inject(HttpClient);
  private busy = false;
  wa = 'https://wa.me/' + SITE.whatsappNumber;
  async submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (this.busy || !f.reportValidity()) return;
    const v = Object.fromEntries(new FormData(f).entries()) as Record<string, string>;
    const body: Record<string, string> = {};
    for (const k of Object.keys(v)) { const s = String(v[k]).trim(); if (s) body[k] = s; }
    this.busy = true;
    try {
      const r = await firstValueFrom(this.http.post<{ message: string }>(`${API.base}/wholesale`, body));
      this.toast.success(r.message);
      f.reset();
    } catch (err) { this.toast.error(apiError(err)); }
    finally { this.busy = false; }
  }
}