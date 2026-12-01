import { Component } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/breadcrumb/breadcrumb';
import { ProductListing } from '../../../shared/components/product-listing/product-listing';

@Component({
  selector: 'app-shop',
  imports: [Breadcrumb, ProductListing],
  templateUrl: './shop.html',
})
export class Shop {
  crumbs = [{ label: 'Home', link: '/' }, { label: 'Shop' }];
}
