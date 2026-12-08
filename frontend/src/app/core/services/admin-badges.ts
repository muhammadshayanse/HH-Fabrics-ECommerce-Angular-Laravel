import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { AdminAuthService } from './admin-auth';

// Sidebar ke badge counts (naye orders, returns, reviews, messages). Har minute aur har page badalne par refresh.
@Injectable({ providedIn: 'root' })
export class AdminBadges {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private http = inject(HttpClient);
  private auth = inject(AdminAuthService);
  private timer: ReturnType<typeof setInterval> | null = null;
  private busy = false;
  counts = signal<Record<string, number>>({});

  start() {
    if (!this.browser || this.timer) return;
    this.refresh();
    this.timer = setInterval(() => this.refresh(), 60000);
  }
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }

  async refresh() {
    if (!this.browser || this.busy || !this.auth.user()) return;
    this.busy = true;
    try { this.counts.set(await firstValueFrom(this.http.get<Record<string, number>>(`${API.base}/admin/badges`))); }
    catch { /* badge na aaye to page chalta rahe */ }
    finally { this.busy = false; }
  }
}