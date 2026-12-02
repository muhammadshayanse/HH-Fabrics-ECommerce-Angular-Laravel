import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/catalog';
import { ColorSwatches } from '../color-swatches/color-swatches';
import { Price } from '../price/price';
import { StatusChip } from '../status-chip/status-chip';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, ColorSwatches, Price, StatusChip],
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<Product>();
  categoryName = input('Wash & Wear');
  badge = input<string | null>(null);
  selected = signal(0);
  variant = computed(() => this.product().variants[this.selected()] ?? this.product().variants[0]);
  image = computed(() => this.variant()?.images?.[0] ?? null);
  swatches = computed(() => this.product().variants.map(v => ({ name: v.color, hex: v.hex })));
  soldOut = computed(() => this.product().variants.every(v => v.stockSuits <= 0));
  low = computed(() => this.variant().stockSuits > 0 && this.variant().stockSuits <= 5);
}
