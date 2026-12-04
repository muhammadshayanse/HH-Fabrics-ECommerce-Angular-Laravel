import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface Review { orderNo: string; productSlug: string; rating: number; text: string; createdAt: string; }

// Mock: sirf customer ke apne likhe hue reviews. Koi nakli review nahi.
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  list = signal<Review[]>(this.read());
  private read(): Review[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem('hh_reviews') ?? '[]'); } catch { return []; }
  }
  has(orderNo: string, slug: string) { return this.list().some(r => r.orderNo === orderNo && r.productSlug === slug); }
  add(orderNo: string, productSlug: string, rating: number, text: string) {
    const l = [...this.list(), { orderNo, productSlug, rating, text, createdAt: new Date().toISOString() }];
    this.list.set(l);
    if (this.browser) localStorage.setItem('hh_reviews', JSON.stringify(l));
  }
}
