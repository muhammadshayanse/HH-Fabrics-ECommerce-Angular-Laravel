import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API } from '../../../core/services/catalog';
import { apiError } from '../../../core/services/admin-orders';
import { SITE } from '../../../core/config/site';
import { NotificationService } from '../../../core/services/notifications';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-contact',
  imports: [RouterLink],
  template: `
<div class="max-w-[640px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Get in touch</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Contact us</h1></div>
  <p class="font-body text-body-md text-light-on-surface-variant">Questions about a fabric or an order? Send us a message and we will reply as soon as we can.</p>
  <a [href]="wa" target="_blank" rel="noopener" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Or message us on WhatsApp</a>

  @if (sent(); as s) {
    <div role="status" class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
      <h2 class="font-headline text-headline-md">Message received</h2>
      @if (s.reference) {
        <p class="font-body text-body-md">Your reference: <strong class="tabular-nums">{{ s.reference }}</strong></p>
      }
      <p class="font-body text-body-md text-light-on-surface-variant">When we reply, you will see it under the bell icon at the top of this page on this device. We will also email you if you gave an email address.</p>
      <div class="flex flex-wrap gap-gutter-md">
        <a routerLink="/notifications" class="min-h-[48px] inline-flex items-center px-gutter-xl rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">View notifications</a>
        <button type="button" (click)="sent.set(null)" class="min-h-[48px] px-gutter-xl rounded-sm border border-light-primary text-light-primary font-label text-label-lg">Send another message</button>
      </div>
    </div>
  } @else {
    <form (submit)="submit($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
      <input name="name" type="text" required placeholder="Your name *" aria-label="Your name" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
      <input name="phone" type="tel" required placeholder="Phone number *" aria-label="Phone number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
      <input name="email" type="email" placeholder="Email" aria-label="Email" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
      <textarea name="message" rows="4" required placeholder="Message *" aria-label="Message" class="px-4 py-3 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></textarea>
      <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Send</button>
    </form>
  }
</div>`,
})
export class Contact {
  private toast = inject(ToastService);
  private http = inject(HttpClient);
  private notif = inject(NotificationService);
  private busy = false;
  sent = signal<{ reference: string | null } | null>(null);
  wa = 'https://wa.me/' + SITE.whatsappNumber;

  async submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (this.busy || !f.reportValidity()) return;
    const v = Object.fromEntries(new FormData(f).entries()) as Record<string, string>;
    const body: Record<string, string> = {};
    for (const k of Object.keys(v)) { const s = String(v[k]).trim(); if (s) body[k] = s; }
    this.busy = true;
    try {
      const r = await firstValueFrom(this.http.post<{ message: string; reference?: string | null }>(`${API.base}/contact`, body));
      const ref = r.reference ?? null;
      if (ref && body['phone']) this.notif.track(ref, body['phone']);
      this.toast.success(r.message);
      f.reset();
      this.sent.set({ reference: ref });
    } catch (err) { this.toast.error(apiError(err)); }
    finally { this.busy = false; }
  }
}