import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-faq',
  imports: [RouterLink],
  template: `
<div class="max-w-[800px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Help</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Frequently asked questions</h1></div>
  <details class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg"><summary class="font-label text-label-lg cursor-pointer">What is the price and length of a suit?</summary><p class="font-body text-body-md text-light-on-surface-variant pt-gutter-sm">Prices are per suit of 4.5 metres. A double suit is 9 metres at double the price.</p></details>
  <details class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg"><summary class="font-label text-label-lg cursor-pointer">How much is delivery?</summary><p class="font-body text-body-md text-light-on-surface-variant pt-gutter-sm">Standard delivery is Rs. 250 and express is Rs. 450. Delivery is free on orders above Rs. 6,000.</p></details>
  <details class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg"><summary class="font-label text-label-lg cursor-pointer">How can I pay?</summary><p class="font-body text-body-md text-light-on-surface-variant pt-gutter-sm">Cash on Delivery, bank transfer (IBFT), Easypaisa or JazzCash.</p></details>
  <details class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg"><summary class="font-label text-label-lg cursor-pointer">Can I exchange a fabric?</summary><p class="font-body text-body-md text-light-on-surface-variant pt-gutter-sm">Yes, within 7 days of delivery, for uncut fabric only.</p></details>
  <details class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg"><summary class="font-label text-label-lg cursor-pointer">Will the colour match my screen?</summary><p class="font-body text-body-md text-light-on-surface-variant pt-gutter-sm">Screens vary a little. If a shade matters, request a swatch first.</p></details>
  <a routerLink="/shop" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Continue shopping</a>
</div>`,
})
export class Faq {}
