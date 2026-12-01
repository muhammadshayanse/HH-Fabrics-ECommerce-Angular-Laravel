import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { NAV_COLORS } from '../../../core/config/site';
import { ProductListing } from '../../../shared/components/product-listing/product-listing';

const CATEGORY_INFO: Record<string, { name: string; text: string }> = {
  'wash-and-wear': { name: 'Wash & Wear', text: 'All-season, easy-care unstitched suiting with clean drape and lasting color. Sold in 4.5 m suits and 9 m double cuts.' },
  'cotton': { name: 'Cotton', text: 'Our cotton range is coming soon.' },
  'boski': { name: 'Boski', text: 'Our boski range is coming soon.' },
  'winter': { name: 'Winter', text: 'Our winter range is coming soon.' },
};
const titleCase = (s: string) => s.replace(/-/g, ' ').replace(/\b\w/g, m => m.toUpperCase());

@Component({
  selector: 'app-collection',
  imports: [ProductListing],
  templateUrl: './collection.html',
})
export class Collection {
  private route = inject(ActivatedRoute);
  private params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });

  category = computed(() => this.params().get('category'));
  color = computed(() => this.params().get('color'));

  title = computed(() => {
    const col = this.color();
    if (col) return (NAV_COLORS.find(c => c.slug === col)?.name ?? titleCase(col)) + ' fabrics';
    const cat = this.category() ?? '';
    return CATEGORY_INFO[cat]?.name ?? titleCase(cat);
  });
  text = computed(() => {
    if (this.color()) return 'Every fabric available in this color, with live stock for each shade.';
    return CATEGORY_INFO[this.category() ?? '']?.text ?? '';
  });
  crumbs = computed(() => [{ label: 'Home', link: '/' }, { label: 'Shop', link: '/shop' }, { label: this.title() }]);
}

