import { Component, input } from '@angular/core';

@Component({
  selector: 'app-admin-page-header',
  template: `
<div class="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl">
  <div>
    <span class="font-label text-label-sm uppercase text-light-secondary block">{{ eyebrow() }}</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">{{ title() }}</h1>
    @if (subtitle()) { <p class="font-body text-body-sm text-light-on-surface-variant mt-1">{{ subtitle() }}</p> }
  </div>
  <div class="flex flex-wrap items-center gap-gutter-sm"><ng-content /></div>
</div>`,
})
export class AdminPageHeader {
  title = input.required<string>();
  eyebrow = input('Admin');
  subtitle = input('');
}