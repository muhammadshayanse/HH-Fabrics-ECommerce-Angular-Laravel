import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';

export interface User { id: number; name: string; email: string; phone: string; }
interface AuthReply { token: string; user: User; }

const SESSION = 'hh_session';
const TOKEN = 'hh_token';

// Laravel Sanctum (asli login). Token aur session sirf browser storage mein.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private http = inject(HttpClient);
  user = signal<User | null>(this.loadSession());
  isLoggedIn = computed(() => !!this.user());

  constructor() {
    if (!this.browser) return;
    if (!this.token()) { if (this.user()) this.clearLocal(); return; }
    this.http.get<User>(`${API.base}/me`).subscribe({ next: u => this.setUser(u), error: () => { /* 401 par interceptor expire() chalata hai */ } });
  }

  // ---------- public API (sab Promise<string | null>: error message ya null) ----------
  async register(name: string, email: string, phone: string, password: string): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.post<AuthReply>(`${API.base}/register`, { name, email, phone, password }));
      this.start(r);
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  async login(identifier: string, password: string): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.post<AuthReply>(`${API.base}/login`, { identifier: identifier.trim(), password }));
      this.start(r);
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  logout() {
    if (this.token()) this.http.post(`${API.base}/logout`, {}).subscribe({ error: () => {} });
    this.clearLocal();
  }

  async updateProfile(patch: { name: string; email: string; phone: string }): Promise<string | null> {
    try {
      this.setUser(await firstValueFrom(this.http.put<User>(`${API.base}/profile`, patch)));
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  async changePassword(current: string, next: string): Promise<string | null> {
    try {
      await firstValueFrom(this.http.put(`${API.base}/password`, { current, password: next }));
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  /** Interceptor ise tab chalata hai jab server 401 de (token expire / ghalat). */
  expire() { this.clearLocal(); }

  // ---------- helpers ----------
  private token(): string | null {
    if (!this.browser) return null;
    try { return localStorage.getItem(TOKEN); } catch { return null; }
  }
  private start(r: AuthReply) {
    if (this.browser) { try { localStorage.setItem(TOKEN, r.token); } catch { /* storage band */ } }
    this.setUser(r.user);
  }
  private setUser(u: User) {
    this.user.set(u);
    if (this.browser) { try { localStorage.setItem(SESSION, JSON.stringify(u)); } catch { /* ignore */ } }
  }
  private clearLocal() {
    this.user.set(null);
    if (this.browser) { try { localStorage.removeItem(SESSION); localStorage.removeItem(TOKEN); } catch { /* ignore */ } }
  }
  private loadSession(): User | null {
    if (!this.browser) return null;
    try { return JSON.parse(localStorage.getItem(SESSION) ?? 'null'); } catch { return null; }
  }
  private errMsg(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'Cannot reach the server. Please try again.';
      if (e.status === 429) return 'Too many attempts. Please wait a minute and try again.';
      const errs = e.error?.errors;
      if (errs) { const first = Object.values(errs)[0] as string[] | undefined; if (first?.[0]) return first[0]; }
      if (e.error?.message) return String(e.error.message);
    }
    return 'Something went wrong. Please try again.';
  }
}