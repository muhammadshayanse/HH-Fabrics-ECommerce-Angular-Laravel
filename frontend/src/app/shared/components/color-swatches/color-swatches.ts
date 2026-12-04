import { Component, computed, input, model, signal } from '@angular/core';

export interface SwatchColor { name: string; hex: string; soldOut?: boolean; }

@Component({
  selector: 'app-color-swatches',
  templateUrl: './color-swatches.html',
})
export class ColorSwatches {
  colors = input.required<SwatchColor[]>();
  selected = model(0);
  max = input(0);
  size = input<'sm' | 'lg'>('sm');
  expanded = signal(false);
  visible = computed(() =>
    this.max() > 0 && !this.expanded() ? this.colors().slice(0, this.max()) : this.colors());
  extra = computed(() => Math.max(0, this.colors().length - this.visible().length));
}