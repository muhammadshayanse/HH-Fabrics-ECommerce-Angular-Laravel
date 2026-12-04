import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../core/config/site';

@Component({
  selector: 'app-server-error',
  imports: [RouterLink],
  template: `
<div class="max-w-[560px] mx-auto w-full px-page-margin py-section text-center flex flex-col items-center gap-gutter-lg">
  <span class="material-symbols-outlined text-[64px] text-error">error</span>
  <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Something went wrong</h1>
  <p class="font-body text-body-md text-light-on-surface-variant">This is on our side. Please try again in a moment. If it keeps happening, message us on WhatsApp.</p>
  <div class="flex flex-wrap justify-center gap-gutter-md">
    <button type="button" (click)="reload()" class="min-h-[48px] px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Try again</button>
    <a routerLink="/" class="inline-flex items-center justify-center min-h-[48px] px-8 rounded-sm border border-light-primary text-light-primary font-label text-label-lg">Go to Home</a>
    <a [href]="wa" target="_blank" rel="noopener" class="inline-flex items-center justify-center min-h-[48px] px-8 rounded-sm border border-light-outline font-label text-label-lg">WhatsApp</a>
  </div>
</div>`,
})
export class ServerError {
  wa = 'https://wa.me/' + SITE.whatsappNumber;
  reload() { if (typeof location !== 'undefined') location.reload(); }
}
