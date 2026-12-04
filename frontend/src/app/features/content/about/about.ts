import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  template: `
<div class="max-w-[800px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Our story</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">About HH Fabrics</h1></div>
  <p class="font-body text-body-md text-light-on-surface-variant">HH Fabrics sells unstitched fabric by the suit. Each suit is 4.5 metres, and you can also choose a double suit of 9 metres.</p>
  <p class="font-body text-body-md text-light-on-surface-variant">We keep things simple: clear prices, clear colours, and honest photos and details. If you are unsure about a shade, ask us on WhatsApp or request a swatch before you order.</p>
  <a routerLink="/swatch-request" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Request a swatch</a>
  <a routerLink="/shop" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Continue shopping</a>
</div>`,
})
export class About {}
