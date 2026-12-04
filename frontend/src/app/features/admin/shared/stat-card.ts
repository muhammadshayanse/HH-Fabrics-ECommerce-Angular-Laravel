import { Component, input } from '@angular/core';

@Component({
  selector: 'app-admin-stat-card',
  template: `
<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
  <div class="flex items-center justify-between">
    <span class="font-label text-label-sm uppercase text-light-on-surface-variant">{{ label() }}</span>
    <span class="material-symbols-outlined text-[20px] text-taupe-gold">{{ icon() }}</span>
  </div>
  <span class="font-headline text-headline-md-desktop tabular-nums">{{ value() }}</span>
  @if (hint()) {
    <span class="font-label text-label-sm"
      [class.text-success]="tone() === 'success'" [class.text-error]="tone() === 'error'"
      [class.text-light-on-surface-variant]="tone() === 'neutral'" [class.text-light-secondary]="tone() === 'warn'">{{ hint() }}</span>
  }
</div>`,
})
export class AdminStatCard {
  label = input.required<string>();
  value = input.required<string | number>();
  hint = input('');
  icon = input('trending_up');
  tone = input<'neutral' | 'success' | 'warn' | 'error'>('neutral');
}