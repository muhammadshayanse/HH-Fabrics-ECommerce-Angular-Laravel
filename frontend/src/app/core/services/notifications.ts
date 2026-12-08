import { Injectable, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { AuthService } from './auth';

export interface AppNotification {
  id: number;
  type: 'order' | 'payment' | 'return' | 'message' | string;
  title: string;
  body: string;
  link: string | null;
  ref: string | null;
  meta: { yourMessage?: string } | null;
  read: boolean;
  createdAt: string;
}
interface Reply { notifications: AppNotification[]; unread: number; }
interface Ref { ref: string; phone: string; }

const KEY = 'hh_notify_refs';

export function notifIcon(type: string): string {
  switch (type) {
    case 'payment': return 'payments';
    case 'return': return 'assignment_return';
    case 'message': return 'forum';
    default: return 'package_2';
  }
}

export function timeAgo(iso: string): string {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} day${d > 1 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Bell icon ki notifications. Login customer: token se apni list.
 * Guest: browser mein save kiye gaye (reference, phone) jodiyon se, jo order ya contact bhejte waqt save hoti hain.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));

  items = signal<AppNotification[]>([]);
  unread = signal(0);
  private refs = signal<Ref[]>(this.readRefs());
  hasSource = computed(() => this.auth.isLoggedIn() || this.refs().length > 0);

  constructor() {
    effect(() => {
      this.auth.user();
      this.refs();
      untracked(() => { void this.refresh(); });
    });
    if (this.browser) {
      setInterval(() => { if (document.visibilityState === 'visible') void this.refresh(); }, 60000);
    }
  }

  async refresh(): Promise<void> {
    if (!this.browser) return;
    try {
      let r: Reply | null = null;
      if (this.auth.isLoggedIn()) {
        r = await firstValueFrom(this.http.get<Reply>(`${API.base}/notifications`));
      } else if (this.refs().length > 0) {
        r = await firstValueFrom(this.http.post<Reply>(`${API.base}/notifications/guest`, { items: this.refs() }));
      }
      this.items.set(r?.notifications ?? []);
      this.unread.set(r?.unread ?? 0);
    } catch { /* network ya 401: purani list rehne do */ }
  }

  /** Order ya contact message ka reference + phone yaad rakho, taake guest ko jawab dikhe. */
  track(ref: string, phone: string) {
    const r = (ref ?? '').trim().toUpperCase();
    const p = (phone ?? '').replace(/[\s-]/g, '');
    if (!r || !p) return;
    const list = [{ ref: r, phone: p }, ...this.refs().filter(x => x.ref !== r)].slice(0, 20);
    this.refs.set(list);
    if (this.browser) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage band */ } }
  }

  async markRead(ids?: number[]): Promise<void> {
    const all = !ids || ids.length === 0;
    this.items.update(l => l.map(n => (all || ids!.includes(n.id) ? { ...n, read: true } : n)));
    this.unread.set(this.items().filter(n => !n.read).length);
    try {
      if (this.auth.isLoggedIn()) {
        await firstValueFrom(this.http.post(`${API.base}/notifications/read`, { ids: ids ?? [] }));
      } else if (this.refs().length > 0) {
        await firstValueFrom(this.http.post(`${API.base}/notifications/guest/read`, { items: this.refs(), ids: ids ?? [] }));
      }
    } catch { void this.refresh(); }
  }

  private readRefs(): Ref[] {
    if (!this.browser) return [];
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(v) ? v.filter(x => x && typeof x.ref === 'string' && typeof x.phone === 'string').slice(0, 20) : [];
    } catch { return []; }
  }
}