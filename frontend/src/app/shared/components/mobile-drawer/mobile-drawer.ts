import { Component, HostListener, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UiService } from '../../../core/services/ui';
import { SITE } from '../../../core/config/site';

@Component({
  selector: 'app-mobile-drawer',
  imports: [RouterLink],
  templateUrl: './mobile-drawer.html',
})
export class MobileDrawer {
  ui = inject(UiService);
  site = SITE;
  links = [
    { label: 'Wholesale', to: '/wholesale' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact & Showroom', to: '/contact' },
    { label: 'Track Order', to: '/track-order' },
  ];
  private doc = inject(DOCUMENT);
  constructor() {
    effect(() => { this.doc.body.style.overflow = this.ui.drawerOpen() ? 'hidden' : ''; });
  }
  @HostListener('document:keydown.escape') onEsc() { this.ui.drawerOpen.set(false); }
}



