import { Component, inject, signal } from '@angular/core';
import { Product } from '../../../core/models/catalog';
import { ToastService } from '../../../core/services/toast';
import { Breadcrumb } from '../../../shared/components/breadcrumb/breadcrumb';
import { ColorSwatches } from '../../../shared/components/color-swatches/color-swatches';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { Modal } from '../../../shared/components/modal/modal';
import { Price } from '../../../shared/components/price/price';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { QuantityStepper } from '../../../shared/components/quantity-stepper/quantity-stepper';
import { Skeleton } from '../../../shared/components/skeleton/skeleton';
import { StatusChip } from '../../../shared/components/status-chip/status-chip';

@Component({
  selector: 'app-styleguide',
  imports: [Breadcrumb, ColorSwatches, EmptyState, Modal, Price, ProductCard, QuantityStepper, Skeleton, StatusChip],
  templateUrl: './styleguide.html',
})
export class Styleguide {
  toast = inject(ToastService);
  qty = signal(1);
  open = signal(false);
  sel = signal(0);
  crumbs = [{ label: 'Home', link: '/' }, { label: 'Shop', link: '/shop' }, { label: 'Bristol Textured' }];
  colors = [
    { name: 'Black', hex: '#1C1C1E' }, { name: 'Maroon', hex: '#5A2A3A' },
    { name: 'Navy', hex: '#1F2D4A' }, { name: 'Mustard', hex: '#B9803A' },
  ];
  sample: Product = {
    id: 1, slug: 'bristol-textured', name: 'Bristol Textured', brand: 'HH fabrics', categorySlug: 'wash-and-wear',
    description: '', composition: 'To be confirmed', season: 'All season', width: 'To be confirmed', pricePerSuit: 4850,
    variants: [
      { id: 101, sku: 'BR-BLK-45', color: 'Black', hex: '#1C1C1E', stockSuits: 28, price: 4850, images: [] },
      { id: 102, sku: 'BR-MRN-45', color: 'Maroon', hex: '#5A2A3A', stockSuits: 12, price: 4850, images: [] },
      { id: 103, sku: 'BR-NVY-45', color: 'Navy', hex: '#1F2D4A', stockSuits: 22, price: 4850, images: [] },
      { id: 104, sku: 'BR-MST-45', color: 'Mustard', hex: '#B9803A', stockSuits: 3, price: 4850, images: [] },
    ],
  };
  soldOut: Product = { ...this.sample, id: 2, slug: 'sold-out', name: 'Sold Out Sample',
    variants: this.sample.variants.map(v => ({ ...v, stockSuits: 0 })) };
}
