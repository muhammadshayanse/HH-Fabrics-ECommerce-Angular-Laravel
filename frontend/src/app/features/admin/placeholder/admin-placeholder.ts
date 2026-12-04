import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-admin-placeholder',
  template: `
<div class="flex flex-col gap-gutter-lg">
  <div>
    <span class="font-label text-label-sm uppercase text-light-secondary block">Admin</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">{{ title() }}</h1>
  </div>
  <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl font-body text-body-md text-light-on-surface-variant">
    This page is being built.
  </div>
</div>`,
})
export class AdminPlaceholder {
  private data = toSignal(inject(ActivatedRoute).data);
  title = computed(() => (this.data()?.['title'] as string) ?? 'Admin');
}