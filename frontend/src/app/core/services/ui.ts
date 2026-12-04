import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiService {
  mega = signal<'shop' | 'colors' | null>(null);
  drawerOpen = signal(false);
  toggleMega(k: 'shop' | 'colors') { this.mega.update(c => (c === k ? null : k)); }
  private megaTimer: ReturnType<typeof setTimeout> | undefined;
  openMega(k: 'shop' | 'colors') { clearTimeout(this.megaTimer); this.mega.set(k); }
  cancelClose() { clearTimeout(this.megaTimer); }
  closeMegaSoon() {
    clearTimeout(this.megaTimer);
    this.megaTimer = setTimeout(() => this.mega.set(null), 150);
  }
  closeAll() { this.mega.set(null); this.drawerOpen.set(false); }
}
