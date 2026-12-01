import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { UiService } from '../../core/services/ui';
import { AnnouncementBar } from '../../shared/components/announcement-bar/announcement-bar';
import { Header } from '../../shared/components/header/header';
import { Footer } from '../../shared/components/footer/footer';
import { MobileDrawer } from '../../shared/components/mobile-drawer/mobile-drawer';
import { BottomTabBar } from '../../shared/components/bottom-tab-bar/bottom-tab-bar';
import { WhatsappButton } from '../../shared/components/whatsapp-button/whatsapp-button';
import { Toast } from '../../shared/components/toast/toast';

@Component({
  selector: 'app-store-layout',
  imports: [RouterOutlet, AnnouncementBar, Header, Footer, MobileDrawer, BottomTabBar, WhatsappButton, Toast],
  templateUrl: './store-layout.html',
})
export class StoreLayout {
  constructor() {
    const ui = inject(UiService);
    inject(Router).events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => ui.closeAll());
  }
}

