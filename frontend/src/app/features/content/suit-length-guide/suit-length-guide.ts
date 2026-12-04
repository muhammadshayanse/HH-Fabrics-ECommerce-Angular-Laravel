import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-suit-length-guide',
  imports: [RouterLink],
  template: `
<div class="max-w-[800px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Help</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Suit length guide</h1></div>
  <div class="grid sm:grid-cols-2 gap-gutter-lg">
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1"><h2 class="font-headline text-title-lg text-light-on-surface">Single suit</h2><p class="font-body text-body-md text-light-on-surface-variant">4.5 metres. Price shown on the product page is per suit.</p></div>
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1"><h2 class="font-headline text-title-lg text-light-on-surface">Double suit</h2><p class="font-body text-body-md text-light-on-surface-variant">9 metres, for two suits or extra length. The price is double the single suit.</p></div>
  </div>
  <p class="font-body text-body-md text-light-on-surface-variant">Not sure how much you need? Message us your size or style on WhatsApp and we will help you choose.</p>
  <a routerLink="/shop" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Continue shopping</a>
</div>`,
})
export class SuitLengthGuide {}
