import { Component, HostListener, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart';
import { UiService } from '../../../core/services/ui';
import { MegaMenu } from '../mega-menu/mega-menu';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, MegaMenu],
  templateUrl: './header.html',
})
export class Header {
  ui = inject(UiService);
  cart = inject(CartService);
  @HostListener('document:keydown.escape') onEsc() { this.ui.closeAll(); }
}
