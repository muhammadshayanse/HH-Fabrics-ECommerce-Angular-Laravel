import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const COMPARE_MAX = 3;

// Compare list: product slugs, browser mein save (guest aur login dono ke liye).
@Injectable({ providedIn: 'root' })
export class CompareService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  slugs = signal<string[]>(this.read());
  private read(): string[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem('hh_compare') ?? '[]'); } catch { return []; }
  }
  has(slug: string) { return this.slugs().includes(slug); }
  full() { return this.slugs().length >= COMPARE_MAX; }
  toggle(slug: string) {
    if (!this.has(slug) && this.full()) return;
    const l = this.has(slug) ? this.slugs().filter(s => s !== slug) : [...this.slugs(), slug];
    this.set(l);
  }
  clear() { this.set([]); }
  private set(l: string[]) {
    this.slugs.set(l);
    if (this.browser) localStorage.setItem('hh_compare', JSON.stringify(l));
  }
}