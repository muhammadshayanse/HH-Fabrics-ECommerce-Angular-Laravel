import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
<div class="max-w-[640px] mx-auto w-full px-page-margin py-section text-center flex flex-col items-center gap-gutter-lg">
  <span class="material-symbols-outlined text-[64px] text-light-secondary">texture</span>
  <span class="font-label text-label-sm uppercase text-light-secondary">Error 404</span>
  <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">This page could not be found</h1>
  <p class="font-body text-body-md text-light-on-surface-variant">The link may be old or mistyped. Try searching for a fabric or head back to the shop.</p>
  <form (submit)="$event.preventDefault()" action="/search" class="w-full flex gap-gutter-sm">
    <input name="q" placeholder="Search fabrics, colours" aria-label="Search" class="flex-1 min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest focus:outline-none focus:border-light-primary">
    <button type="submit" class="min-h-[48px] px-6 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Search</button>
  </form>
  <div class="flex flex-wrap justify-center gap-gutter-md">
    <a routerLink="/" class="inline-flex items-center justify-center min-h-[48px] px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Go to Home</a>
    <a routerLink="/shop" class="inline-flex items-center justify-center min-h-[48px] px-8 rounded-sm border border-light-primary text-light-primary font-label text-label-lg">Shop fabrics</a>
  </div>
</div>`,
})
export class NotFound {}
