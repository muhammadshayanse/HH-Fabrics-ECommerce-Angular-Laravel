import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Breadcrumb } from '../../../shared/components/breadcrumb/breadcrumb';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ProductListing } from '../../../shared/components/product-listing/product-listing';

@Component({
  selector: 'app-search-results',
  imports: [Breadcrumb, EmptyState, ProductListing],
  templateUrl: './search-results.html',
})
export class SearchResults {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  q = computed(() => (this.params().get('q') ?? '').trim());
  crumbs = [{ label: 'Home', link: '/' }, { label: 'Search' }];

  go(e: Event, value: string) {
    e.preventDefault();
    this.router.navigate(['/search'], { queryParams: { q: value.trim() || null } });
  }
}
