import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from '../../../core/services/catalog';
import { apiError } from '../../../core/services/admin-orders';
import { SITE } from '../../../core/config/site';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-swatch-request',
  template: `
<div class="max-w-[640px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Not sure about a shade?</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Request a swatch</h1></div>
  <p class="font-body text-body-md text-light-on-surface-variant">Tell us which fabric and colour you are considering and where to send the swatch.</p>
  <a [href]="wa" target="_blank" rel="noopener" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Or message us on WhatsApp</a>
  <form (submit)="submit($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
    <input name="name" type="text" required placeholder="Your name *" aria-label="Your name" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="phone" type="tel" required placeholder="Phone number *" aria-label="Phone number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <textarea name="address" rows="4" required placeholder="Delivery address *" aria-label="Delivery address" class="px-4 py-3 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></textarea>
    <input name="fabric" type="text" required placeholder="Fabric and colour *" aria-label="Fabric and colour" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Send</button>
  </form>
</div>`,
})
export class SwatchRequest {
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
      const r = await firstValueFrom(this.http.post<{ message: string }>(`${API.base}/swatch-request`, body));
      this.toast.success(r.message);
      f.reset();
    } catch (err) { this.toast.error(apiError(err)); }
    finally { this.busy = false; }
  }
}