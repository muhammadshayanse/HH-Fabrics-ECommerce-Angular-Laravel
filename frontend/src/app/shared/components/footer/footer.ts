import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../../core/config/site';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
})
export class Footer {
  site = SITE;
  year = new Date().getFullYear();
  wa = 'https://wa.me/' + SITE.whatsappNumber;
  tel = 'tel:' + SITE.phone.replaceAll(' ', '');
  mail = 'mailto:' + SITE.email;
  payments = ['Cash on Delivery', 'Bank Transfer (IBFT)', 'Easypaisa', 'JazzCash'];
  shop = [
    { label: 'Wash & Wear', to: '/shop/wash-and-wear' }, { label: 'Cotton', to: '/shop/cotton' },
    { label: 'Boski', to: '/shop/boski' }, { label: 'Winter', to: '/shop/winter' },
    { label: 'New Arrivals', to: '/shop' }, { label: 'Shop by Color', to: '/shop' },
  ];
  help = [
    { label: 'Track Order', to: '/track-order' }, { label: 'Shipping & COD', to: '/policy/shipping' },
    { label: '7-Day Exchange', to: '/policy/returns' }, { label: 'Suit Length Guide', to: '/suit-length-guide' },
    { label: 'FAQ', to: '/faq' }, { label: 'Wholesale', to: '/wholesale' },
  ];
}
