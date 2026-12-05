import { Injectable, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API } from './catalog';
import { AuthService } from './auth';

// Guest: slugs browser mein (hh_wish_0). Login: server par; guest ki list login par merge ho jati hai.
@Injectable({ providedIn: 'root' })
export class WishlistService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private auth = inject(AuthService);
  private http = inject(HttpClient);
  private uid = computed(() => this.auth.user()?.id ?? 0);
  slugs = signal<string[]>([]);

  constructor() {
    effect(() => { const id = this.uid(); untracked(() => this.init(id)); });
  }

  private remote() { return this.uid() > 0 && !API.mockAuth; }

  private init(id: number) {
    if (!this.browser) return;
    if (id === 0 || API.mockAuth) { this.slugs.set(this.loadLocal(id)); return; }
    const guest = this.loadLocal(0);
    this.http.post<string[]>(`${API.base}/wishlist/sync`, { slugs: guest }).subscribe({
      next: l => { this.slugs.set(l); this.saveLocal(0, []); },
      error: () => this.slugs.set([]),
    });
  }

  has(slug: string) { return this.slugs().includes(slug); }

  toggle(slug: string) {
    const was = this.has(slug);
    const next = was ? this.slugs().filter(s => s !== slug) : [...this.slugs(), slug];
    const prev = this.slugs();
    this.slugs.set(next);
    if (!this.remote()) { this.saveLocal(this.uid(), next); return; }
    const url = `${API.base}/wishlist/${encodeURIComponent(slug)}`;
    const req = was ? this.http.delete<string[]>(url) : this.http.put<string[]>(url, {});
    req.subscribe({ next: l => this.slugs.set(l), error: () => this.slugs.set(prev) });
  }

  private loadLocal(id: number): string[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem('hh_wish_' + id) ?? '[]'); } catch { return []; }
  }
  private saveLocal(id: number, l: string[]) {
    if (!this.browser) return;
    try { localStorage.setItem('hh_wish_' + id, JSON.stringify(l)); } catch { /* ignore */ }
  }
}