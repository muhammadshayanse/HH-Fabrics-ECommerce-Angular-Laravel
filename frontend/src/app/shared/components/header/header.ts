import { CompareService } from '../../../core/services/compare';
import { WishlistService } from '../../../core/services/wishlist';
import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart';
import { AppNotification, NotificationService, notifIcon, timeAgo } from '../../../core/services/notifications';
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
  wish = inject(WishlistService);
  cmp = inject(CompareService);
  notif = inject(NotificationService);
  private router = inject(Router);

  bellOpen = signal(false);
  top = computed(() => this.notif.items().slice(0, 6));
  icon = notifIcon;
  ago = timeAgo;

  @HostListener('document:keydown.escape') onEsc() { this.ui.closeAll(); this.bellOpen.set(false); }

  toggleBell() {
    this.bellOpen.update(v => !v);
    if (this.bellOpen()) void this.notif.refresh();
  }
  open(n: AppNotification) {
    this.bellOpen.set(false);
    if (!n.read) void this.notif.markRead([n.id]);
    void this.router.navigateByUrl(n.link || '/notifications');
  }
  markAll() { void this.notif.markRead(); }
}