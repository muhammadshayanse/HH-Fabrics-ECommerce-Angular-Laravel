import { Component } from '@angular/core';
import { SITE } from '../../../core/config/site';

@Component({
  selector: 'app-maintenance',
  template: `
<div class="max-w-[560px] mx-auto w-full px-page-margin py-section text-center flex flex-col items-center gap-gutter-lg">
  <img src="/logo-176.png" width="88" height="88" alt="HH Fabrics" class="w-20 h-20 object-contain">
  <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">We will be back shortly</h1>
  <p class="font-body text-body-md text-light-on-surface-variant">HH Fabrics is being updated. Orders and browsing will be available again soon. For anything urgent, message us on WhatsApp.</p>
  <a [href]="wa" target="_blank" rel="noopener" class="inline-flex items-center justify-center min-h-[48px] px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Chat on WhatsApp</a>
</div>`,
})
export class Maintenance { wa = 'https://wa.me/' + SITE.whatsappNumber; }
