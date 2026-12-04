import { Injectable, PLATFORM_ID, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface Coupon { id: number; code: string; type: 'percent' | 'fixed'; value: number; minOrder: number; maxDiscount: number; limit: number; used: number; expires: string; active: boolean; }
export interface Banner { id: number; title: string; subtitle: string; cta: string; link: string; slot: 'hero' | 'strip'; active: boolean; image?: string; imageAlt?: string; }
export interface CmsPage { slug: string; title: string; body: string; published: boolean; updatedAt: string; }
export type LeadStatus = 'new' | 'contacted' | 'quoted' | 'won' | 'lost';
export interface WholesaleInquiry { id: number; business: string; contact: string; phone: string; city: string; quantity: string; message: string; createdAt: string; status: LeadStatus; note: string; }
export type MsgStatus = 'new' | 'replied' | 'closed';
export interface SupportMessage {
  id: number; kind: 'contact' | 'swatch'; name: string; phone: string; email: string; subject: string; message: string;
  address?: string; fabric?: string; createdAt: string; status: MsgStatus; reply: string;
}

export const LEAD_STATUSES: LeadStatus[] = ['new', 'contacted', 'quoted', 'won', 'lost'];
const today = () => new Date().toISOString().slice(0, 10);

@Injectable({ providedIn: 'root' })
export class AdminOps {
  private nid = 100;
  private next() { return ++this.nid; }

  // Banners browser mein save hote hain (mock mode). Backend ke baad API se badal jayega.
  private bannersLoaded = false;
  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    afterNextRender(() => {
      try {
        const s = JSON.parse(localStorage.getItem('hh_banners') ?? 'null');
        if (Array.isArray(s) && s.length) {
          this.banners.set(s);
          this.nid = Math.max(this.nid, ...s.map((b: Banner) => b.id));
        }
      } catch { /* ignore */ }
      this.bannersLoaded = true;
    });
    effect(() => {
      const b = this.banners();
      if (!this.bannersLoaded) return;
      try { localStorage.setItem('hh_banners', JSON.stringify(b)); } catch { /* storage full */ }
    });
  }

  // ---------- coupons ----------
  coupons = signal<Coupon[]>([
    { id: 1, code: 'WELCOME10', type: 'percent', value: 10, minOrder: 3000, maxDiscount: 1000, limit: 100, used: 12, expires: '2027-03-31', active: true },
    { id: 2, code: 'SAVE500', type: 'fixed', value: 500, minOrder: 9000, maxDiscount: 0, limit: 0, used: 4, expires: '', active: true },
    { id: 3, code: 'EID2026', type: 'percent', value: 15, minOrder: 5000, maxDiscount: 1500, limit: 50, used: 50, expires: '2026-06-30', active: false },
  ]);
  isExpired(c: Coupon) { return !!c.expires && c.expires < today(); }

  addCoupon(c: Omit<Coupon, 'id' | 'used' | 'active'>): string | null {
    const code = c.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{3,20}$/.test(code)) return 'Code must be 3 to 20 letters or numbers, no spaces.';
    if (this.coupons().some(x => x.code === code)) return 'That code already exists.';
    if (c.type === 'percent' && (c.value < 1 || c.value > 100)) return 'Percentage must be between 1 and 100.';
    if (c.type === 'fixed' && c.value <= 0) return 'Discount amount must be more than zero.';
    if (c.minOrder < 0 || c.maxDiscount < 0 || c.limit < 0) return 'Numbers cannot be negative.';
    if (c.expires && c.expires < today()) return 'Expiry date is in the past.';
    this.coupons.update(l => [{ ...c, code, id: this.next(), used: 0, active: true }, ...l]);
    return null;
  }
  toggleCoupon(id: number) { this.coupons.update(l => l.map(c => (c.id === id ? { ...c, active: !c.active } : c))); }
  removeCoupon(id: number): string | null {
    const c = this.coupons().find(x => x.id === id);
    if (c && c.used > 0) return 'This coupon has been used. Deactivate it instead of deleting.';
    this.coupons.update(l => l.filter(x => x.id !== id)); return null;
  }

  // ---------- banners ----------
  banners = signal<Banner[]>([
    { id: 1, title: 'Wash and Wear, everyday ease', subtitle: 'Fabrics that stay sharp after every wash.', cta: 'Shop now', link: '/shop/wash-and-wear', slot: 'hero', active: true },
    { id: 2, title: 'Winter collection soon', subtitle: 'Karandi and warm weaves arriving.', cta: 'Browse', link: '/shop/winter', slot: 'hero', active: false },
    { id: 3, title: 'Free delivery above Rs. 6,000', subtitle: '', cta: '', link: '', slot: 'strip', active: true },
  ]);
  saveBanner(b: Omit<Banner, 'id' | 'active'>, id: number | null): string | null {
    if (!b.title.trim()) return 'Banner title is required.';
    if (id) this.banners.update(l => l.map(x => (x.id === id ? { ...x, ...b } : x)));
    else this.banners.update(l => [...l, { ...b, id: this.next(), active: true }]);
    return null;
  }
  toggleBanner(id: number) { this.banners.update(l => l.map(b => (b.id === id ? { ...b, active: !b.active } : b))); }
  moveBanner(id: number, dir: -1 | 1) {
    this.banners.update(l => {
      const i = l.findIndex(b => b.id === id), j = i + dir;
      if (i < 0 || j < 0 || j >= l.length) return l;
      const a = [...l]; [a[i], a[j]] = [a[j], a[i]]; return a;
    });
  }
  removeBanner(id: number) { this.banners.update(l => l.filter(b => b.id !== id)); }

  // ---------- CMS pages ----------
  pages = signal<CmsPage[]>([
    { slug: 'shipping', title: 'Shipping policy', published: true, updatedAt: '2026-11-20',
      body: 'Standard delivery: Rs. 250, 3 to 5 working days. Express delivery: Rs. 450, 1 to 2 working days.\nFree standard delivery on orders above Rs. 6,000.\nExpress free-delivery rule: to be confirmed by the owner.' },
    { slug: 'returns', title: 'Returns and exchanges', published: true, updatedAt: '2026-11-20',
      body: 'You can request a return or exchange within 7 days of delivery.\nFabric must be uncut and unopened.\nOur team reviews each request and replies with the outcome.' },
    { slug: 'privacy', title: 'Privacy policy', published: false, updatedAt: '2026-11-20', body: 'Draft. Final wording to be provided by the owner.' },
    { slug: 'terms', title: 'Terms and conditions', published: false, updatedAt: '2026-11-20', body: 'Draft. Final wording to be provided by the owner.' },
  ]);
  savePage(slug: string, patch: Partial<CmsPage>) {
    this.pages.update(l => l.map(p => (p.slug === slug ? { ...p, ...patch, updatedAt: today() } : p)));
  }

  // ---------- wholesale ----------
  wholesale = signal<WholesaleInquiry[]>([
    { id: 1, business: 'Noor Cloth House', contact: 'Imran Noor', phone: '0300-5551234', city: 'Hyderabad', quantity: '200 suits / month', message: 'Looking for Wash and Wear rates for regular supply.', createdAt: '2026-12-02', status: 'new', note: '' },
    { id: 2, business: 'Al-Madina Fabrics', contact: 'Kashif Ali', phone: '0321-8884567', city: 'Sukkur', quantity: '60 suits', message: 'Need Four Season in Navy and Taupe.', createdAt: '2026-11-29', status: 'contacted', note: 'Called, will send rate list.' },
  ]);
  patchLead(id: number, patch: Partial<WholesaleInquiry>) { this.wholesale.update(l => l.map(x => (x.id === id ? { ...x, ...patch } : x))); }

  // ---------- contact + swatch messages ----------
  messages = signal<SupportMessage[]>([
    { id: 1, kind: 'contact', name: 'Rizwan Ahmed', phone: '0333-2220001', email: 'rizwan@example.com', subject: 'Order delivery time', message: 'How long will delivery to Quetta take?', createdAt: '2026-12-03', status: 'new', reply: '' },
    { id: 2, kind: 'contact', name: 'Adeel Shah', phone: '0345-7770002', email: 'adeel@example.com', subject: 'Suit length', message: 'Is one suit enough for a tall person?', createdAt: '2026-12-01', status: 'replied', reply: 'Yes, 4.5 m is enough up to 6 ft. See the length guide.' },
    { id: 3, kind: 'swatch', name: 'Farhan Siddiqui', phone: '0300-9990003', email: '', subject: 'Swatch request', message: 'Please send swatches.', address: 'House 5, Block B, Johar Town, Lahore', fabric: 'Four Season (Navy, Taupe)', createdAt: '2026-12-02', status: 'new', reply: '' },
  ]);
  patchMsg(id: number, patch: Partial<SupportMessage>) { this.messages.update(l => l.map(x => (x.id === id ? { ...x, ...patch } : x))); }

  newLeads = computed(() => this.wholesale().filter(l => l.status === 'new').length);
  newMessages = computed(() => this.messages().filter(m => m.status === 'new').length);
}