import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart';

@Component({
  selector: 'app-bottom-tab-bar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-tab-bar.html',
})
export class BottomTabBar {
  cart = inject(CartService);
  tabs = [
    { label: 'Home', icon: 'home', link: '/', exact: true },
    { label: 'Shop', icon: 'storefront', link: '/shop', exact: false },
    { label: 'Search', icon: 'search', link: '/search', exact: false },
    { label: 'Wishlist', icon: 'favorite', link: '/account/wishlist', exact: false },
    { label: 'Cart', icon: 'shopping_bag', link: '/cart', exact: false },
  ];
}
