import { Component, computed, input, model } from '@angular/core';

export interface SwatchColor { name: string; hex: string; }

@Component({
  selector: 'app-color-swatches',
  templateUrl: './color-swatches.html',
})
export class ColorSwatches {
  colors = input.required<SwatchColor[]>();
  selected = model(0);
  max = input(0);
  size = input<'sm' | 'lg'>('sm');
  visible = computed(() => (this.max() > 0 ? this.colors().slice(0, this.max()) : this.colors()));
  extra = computed(() => Math.max(0, this.colors().length - this.visible().length));
}
