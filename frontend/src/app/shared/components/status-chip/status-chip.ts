import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-chip',
  template: `<span class="inline-flex items-center px-2.5 py-1 rounded-sm border font-label text-label-sm uppercase" [class]="cls()"><ng-content /></span>`,
})
export class StatusChip {
  tone = input<'neutral' | 'success' | 'warn' | 'error'>('neutral');
  cls = computed(() => ({
    neutral: 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant',
    success: 'bg-success/10 text-success border-success/30',
    warn: 'bg-taupe-gold/15 text-light-secondary border-taupe-gold/40',
    error: 'bg-error/10 text-error border-error/30',
  }[this.tone()]));
}
