import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface User { id: number; name: string; email: string; phone: string; }
interface Stored extends User { password: string; }

const USERS = 'hh_users';
const SESSION = 'hh_session';
const digits = (s: string) => s.replace(/\D/g, '').slice(-10);

// MOCK auth (sirf frontend ke liye). Backend tayyar hone par Laravel Sanctum se badal jayega.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  user = signal<User | null>(this.loadSession());
  isLoggedIn = computed(() => !!this.user());

  private users(): Stored[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem(USERS) ?? '[]'); } catch { return []; }
  }
  private saveUsers(list: Stored[]) { if (this.browser) localStorage.setItem(USERS, JSON.stringify(list)); }
  private loadSession(): User | null {
    if (!this.browser) return null;
    try { return JSON.parse(localStorage.getItem(SESSION) ?? 'null'); } catch { return null; }
  }
  private setSession(u: Stored | null) {
    if (!u) { this.user.set(null); if (this.browser) localStorage.removeItem(SESSION); return; }
    const { password, ...pub } = u;
    this.user.set(pub);
    if (this.browser) localStorage.setItem(SESSION, JSON.stringify(pub));
  }

  /** Error message wapas karta hai, ya null agar kamyab. */
  register(name: string, email: string, phone: string, password: string): string | null {
    const list = this.users();
    if (list.some(u => u.email.toLowerCase() === email.toLowerCase())) return 'An account with this email already exists.';
    if (list.some(u => digits(u.phone) === digits(phone))) return 'An account with this phone number already exists.';
    const u: Stored = { id: Date.now(), name, email, phone, password };
    this.saveUsers([...list, u]);
    this.setSession(u);
    return null;
  }
  login(identifier: string, password: string): string | null {
    const id = identifier.trim().toLowerCase();
    const u = this.users().find(x => (x.email.toLowerCase() === id || (digits(id).length >= 10 && digits(x.phone) === digits(id))) && x.password === password);
    if (!u) return 'Incorrect phone/email or password.';
    this.setSession(u);
    return null;
  }
  logout() { this.setSession(null); }

  updateProfile(patch: { name: string; email: string; phone: string }) {
    const cur = this.user();
    if (!cur) return;
    const list = this.users().map(u => (u.id === cur.id ? { ...u, ...patch } : u));
    this.saveUsers(list);
    this.setSession(list.find(u => u.id === cur.id) ?? null);
  }
  changePassword(current: string, next: string): string | null {
    const cur = this.user();
    const list = this.users();
    const u = list.find(x => x.id === cur?.id);
    if (!u || u.password !== current) return 'Current password is incorrect.';
    this.saveUsers(list.map(x => (x.id === u.id ? { ...x, password: next } : x)));
    return null;
  }
}
