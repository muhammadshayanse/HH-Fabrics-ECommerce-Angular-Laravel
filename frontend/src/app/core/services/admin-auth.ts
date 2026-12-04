import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface AdminUser { id: number; name: string; email: string; role: string; }

const SESSION = 'hh_admin_session';

// MOCK admin login (sirf frontend ke liye). Backend par Laravel Sanctum + Spatie roles se badal jayega.
// Integration ke waqt ye hard-coded account hata dena.
const ADMINS = [
  { id: 1, name: 'HH Admin', email: 'admin@hhfabrics.test', password: 'Admin@12345', role: 'super_admin' },
];

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  user = signal<AdminUser | null>(this.load());
  isAdmin = computed(() => !!this.user());

  private load(): AdminUser | null {
    if (!this.browser) return null;
    try { return JSON.parse(localStorage.getItem(SESSION) ?? 'null'); } catch { return null; }
  }

  /** Error message wapas karta hai, ya null agar kamyab. */
  login(email: string, password: string): string | null {
    const a = ADMINS.find(x => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
    if (!a) return 'Incorrect email or password.';
    const { password: _p, ...pub } = a;
    this.user.set(pub);
    if (this.browser) localStorage.setItem(SESSION, JSON.stringify(pub));
    return null;
  }
  logout() {
    this.user.set(null);
    if (this.browser) localStorage.removeItem(SESSION);
  }
}