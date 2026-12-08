import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { AdminAuthService } from './admin-auth';

const SEEN_KEY = 'hh_admin_seen_orders';

// Sidebar/bell ke badge counts. Orders ka badge "unseen pending" orders ginta hai:
// pending order khol lene par woh seen ho jata hai. Har minute aur har page badalne par refresh.
@Injectable({ providedIn: 'root' })
export class AdminBadges {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private http = inject(HttpClient);
  private auth = inject(AdminAuthService);
  private timer: ReturnType<typeof setInterval> | null = null;
  private busy = false;
  private raw = signal<Record<string, number>>({});
  private pending = signal<string[] | null>(null);
  private seen = signal<string[]>(this.readSeen());

  counts = computed(() => {
    const r = this.raw();
    const p = this.pending();
    if (p === null) return r;
    const unseen = p.filter(n => !this.seen().includes(n)).length + Math.max(0, (r['orders'] ?? 0) - p.length);
    return { ...r, orders: unseen };
  });

  start() {
    if (!this.browser || this.timer) return;
    this.refresh();
    this.timer = setInterval(() => this.refresh(), 60000);
  }
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }

  markSeen(no: string) {
    if (!no || this.seen().includes(no)) return;
    const list = [...this.seen(), no].slice(-200);
    this.seen.set(list);
    if (this.browser) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(list)); } catch { /* storage band ho to bhi chalay */ } }
  }

  private readSeen(): string[] {
    if (!this.browser) return [];
    try { const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
  }

  async refresh() {
    if (!this.browser || this.busy || !this.auth.user()) return;
    this.busy = true;
    try {
      const c = await firstValueFrom(this.http.get<Record<string, number>>(`${API.base}/admin/badges`));
      this.raw.set(c);
      if ((c['orders'] ?? 0) > 0) {
        try {
          const r = await firstValueFrom(this.http.get<{ orders: { orderNo: string }[] }>(`${API.base}/admin/orders`, { params: { status: 'pending' } }));
          this.pending.set(r.orders.map(o => o.orderNo));
        } catch { this.pending.set(null); }
      } else { this.pending.set([]); }
    }
    catch { /* badge na aaye to page chalta rahe */ }
    finally { this.busy = false; }
  }
}