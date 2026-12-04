import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from './auth';

// Wishlist product slugs rakhta hai. Login ho to us user ke naam par, warna guest (0) ke naam par.
@Injectable({ providedIn: 'root' })
export class WishlistService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private auth = inject(AuthService);
  slugs = signal<string[]>([]);

  constructor() {
    effect(() => { this.auth.user(); this.slugs.set(this.load()); });
  }
  private key() { return 'hh_wish_' + (this.auth.user()?.id ?? 0); }
  private load(): string[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem(this.key()) ?? '[]'); } catch { return []; }
  }
  has(slug: string) { return this.slugs().includes(slug); }
  toggle(slug: string) {
    const l = this.has(slug) ? this.slugs().filter(s => s !== slug) : [...this.slugs(), slug];
    this.slugs.set(l);
    if (this.browser) localStorage.setItem(this.key(), JSON.stringify(l));
  }
}
