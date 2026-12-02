import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../../../core/services/ui';
import { NAV_COLORS, NAV_SHOP } from '../../../core/config/site';
import { RsCurrency } from '../../pipes/rs-currency';

@Component({
  selector: 'app-mega-menu',
  imports: [RouterLink, RsCurrency],
  templateUrl: './mega-menu.html',
  host: { class: 'hidden md:block' },
})
export class MegaMenu {
  ui = inject(UiService);
  shop = NAV_SHOP;
  colors = NAV_COLORS;
}
