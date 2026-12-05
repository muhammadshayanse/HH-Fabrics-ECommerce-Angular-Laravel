import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';

export interface AdminUser { id: number; name: string; email: string; role: string; roles: string[]; permissions: string[]; }
interface ApiAdmin { id: number; name: string; email: string; roles: string[]; permissions: string[]; }

const SESSION = 'hh_admin_session';
export const ADMIN_TOKEN = 'hh_admin_token';

// Asli admin login: Laravel Sanctum (token ability "admin") + Spatie roles/permissions.
@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private http = inject(HttpClient);
  private router = inject(Router);
  user = signal<AdminUser | null>(this.load());
  isAdmin = computed(() => !!this.user());

  constructor() {
    if (!this.browser) return;
    if (!this.token()) { if (this.user()) this.clearLocal(); return; }   // purana mock session
    this.http.get<ApiAdmin>(`${API.base}/admin/me`).subscribe({ next: u => this.setUser(u), error: () => { /* 401 par interceptor expire() chalata hai */ } });
  }

  /** Permission check, e.g. can('orders.manage'). super_admin ko sab. */
  can(perm: string): boolean {
    const u = this.user();
    return !!u && (u.roles.includes('super_admin') || u.permissions.includes(perm));
  }

  /** Error message ya null (kamyabi). */
  async login(email: string, password: string): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.post<{ token: string; user: ApiAdmin }>(`${API.base}/admin/login`, { email: email.trim(), password }));
      if (this.browser) { try { localStorage.setItem(ADMIN_TOKEN, r.token); } catch { /* storage band */ } }
      this.setUser(r.user);
      return null;
    } catch (e) { return this.errMsg(e); }
  }

  logout() {
    if (this.token()) this.http.post(`${API.base}/admin/logout`, {}).subscribe({ error: () => {} });
    this.clearLocal();
  }

  /** Interceptor ise tab chalata hai jab server 401 de. */
  expire() { this.clearLocal(); this.router.navigateByUrl('/admin/login'); }

  private token(): string | null {
    if (!this.browser) return null;
    try { return localStorage.getItem(ADMIN_TOKEN); } catch { return null; }
  }
  private setUser(a: ApiAdmin) {
    const u: AdminUser = { id: a.id, name: a.name, email: a.email, role: a.roles[0] ?? '', roles: a.roles, permissions: a.permissions };
    this.user.set(u);
    if (this.browser) { try { localStorage.setItem(SESSION, JSON.stringify(u)); } catch { /* ignore */ } }
  }
  private clearLocal() {
    this.user.set(null);
    if (this.browser) { try { localStorage.removeItem(SESSION); localStorage.removeItem(ADMIN_TOKEN); } catch { /* ignore */ } }
  }
  private load(): AdminUser | null {
    if (!this.browser) return null;
    try {
      const u = JSON.parse(localStorage.getItem(SESSION) ?? 'null');
      return u && Array.isArray(u.roles) ? u : null;   // purana mock session (roles ke baghair) ignore
    } catch { return null; }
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