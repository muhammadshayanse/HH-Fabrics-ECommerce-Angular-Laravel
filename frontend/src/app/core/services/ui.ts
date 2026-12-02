import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiService {
  mega = signal<'shop' | 'colors' | null>(null);
  drawerOpen = signal(false);
  toggleMega(k: 'shop' | 'colors') { this.mega.update(c => (c === k ? null : k)); }
  closeAll() { this.mega.set(null); this.drawerOpen.set(false); }
}
