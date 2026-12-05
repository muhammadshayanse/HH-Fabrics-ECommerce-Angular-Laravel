import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';

export interface User { id: number; name: string; email: string; phone: string; }
interface Stored extends User { password: string; }
interface AuthReply { token: string; user: User; }

const USERS = 'hh_users';
const SESSION = 'hh_session';
const TOKEN = 'hh_token';
const digits = (s: string) => s.replace(/\D/g, '').slice(-10);

// API.mockAuth = true  -> browser ki localStorage mein nakli login (sirf testing)
// API.mockAuth = false -> Laravel Sanctum (asli)
@Injectable({ providedIn: 'root' })
export class AuthService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private http = inject(HttpClient);
  user = signal<User | null>(this.loadSession());
  isLoggedIn = computed(() => !!this.user());

  constructor() {
    if (!this.browser || API.mockAuth) return;
    if (!this.token()) { if (this.user()) this.clearLocal(); return; }   // purana mock session
    this.http.get<User>(`${API.base}/me`).subscribe({ next: u => this.setUser(u), error: () => { /* 401 par interceptor expire() chalata hai */ } });
  }

  // ---------- public API (sab Promise<string | null>: error message ya null) ----------
  async register(name: string, email: string, phone: string, password: string): Promise<string | null> {
    if (API.mockAuth) return this.mockRegister(name, email, phone, password);
    try {
      const r = await firstValueFrom(this.http.post<AuthReply>(`${API.base}/register`, { name, email, phone, password }));
      this.start(r);
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  async login(identifier: string, password: string): Promise<string | null> {
    if (API.mockAuth) return this.mockLogin(identifier, password);
    try {
      const r = await firstValueFrom(this.http.post<AuthReply>(`${API.base}/login`, { identifier: identifier.trim(), password }));
      this.start(r);
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  logout() {
    if (!API.mockAuth && this.token()) this.http.post(`${API.base}/logout`, {}).subscribe({ error: () => {} });
    this.clearLocal();
  }

  async updateProfile(patch: { name: string; email: string; phone: string }): Promise<string | null> {
    if (API.mockAuth) { this.mockUpdateProfile(patch); return null; }
    try {
      this.setUser(await firstValueFrom(this.http.put<User>(`${API.base}/profile`, patch)));
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  async changePassword(current: string, next: string): Promise<string | null> {
    if (API.mockAuth) return this.mockChangePassword(current, next);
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

  // ---------- MOCK (sirf mockAuth = true par) ----------
  private users(): Stored[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem(USERS) ?? '[]'); } catch { return []; }
  }
  private saveUsers(list: Stored[]) { if (this.browser) localStorage.setItem(USERS, JSON.stringify(list)); }
  private mockSession(u: Stored | null) {
    if (!u) { this.clearLocal(); return; }
    const { password, ...pub } = u;
    this.setUser(pub);
  }
  private mockRegister(name: string, email: string, phone: string, password: string): string | null {
    const list = this.users();
    if (list.some(u => u.email.toLowerCase() === email.toLowerCase())) return 'An account with this email already exists.';
    if (list.some(u => digits(u.phone) === digits(phone))) return 'An account with this phone number already exists.';
    const u: Stored = { id: Date.now(), name, email, phone, password };
    this.saveUsers([...list, u]);
    this.mockSession(u);
    return null;
  }
  private mockLogin(identifier: string, password: string): string | null {
    const id = identifier.trim().toLowerCase();
    const u = this.users().find(x => (x.email.toLowerCase() === id || (digits(id).length >= 10 && digits(x.phone) === digits(id))) && x.password === password);
    if (!u) return 'Incorrect phone/email or password.';
    this.mockSession(u);
    return null;
  }
  private mockUpdateProfile(patch: { name: string; email: string; phone: string }) {
    const cur = this.user();
    if (!cur) return;
    const list = this.users().map(u => (u.id === cur.id ? { ...u, ...patch } : u));
    this.saveUsers(list);
    this.mockSession(list.find(u => u.id === cur.id) ?? null);
  }
  private mockChangePassword(current: string, next: string): string | null {
    const cur = this.user();
    const list = this.users();
    const u = list.find(x => x.id === cur?.id);
    if (!u || u.password !== current) return 'Current password is incorrect.';
    this.saveUsers(list.map(x => (x.id === u.id ? { ...x, password: next } : x)));
    return null;
  }
}