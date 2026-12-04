import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from './auth';

export interface Address { id: number; label: string; fullName: string; phone: string; city: string; address: string; isDefault: boolean; }

@Injectable({ providedIn: 'root' })
export class AddressService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private auth = inject(AuthService);
  list = signal<Address[]>([]);

  constructor() {
    effect(() => { const u = this.auth.user(); this.list.set(u ? this.load(u.id) : []); });
  }
  private key() { return 'hh_addr_' + (this.auth.user()?.id ?? 0); }
  private load(id: number): Address[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem('hh_addr_' + id) ?? '[]'); } catch { return []; }
  }
  private save(l: Address[]) { this.list.set(l); if (this.browser) localStorage.setItem(this.key(), JSON.stringify(l)); }

  add(a: Omit<Address, 'id' | 'isDefault'>) {
    const l = this.list();
    this.save([...l, { ...a, id: Date.now(), isDefault: l.length === 0 }]);
  }
  update(id: number, a: Omit<Address, 'id' | 'isDefault'>) { this.save(this.list().map(x => (x.id === id ? { ...x, ...a } : x))); }
  remove(id: number) {
    let l = this.list().filter(x => x.id !== id);
    if (l.length && !l.some(x => x.isDefault)) l = l.map((x, i) => ({ ...x, isDefault: i === 0 }));
    this.save(l);
  }
  setDefault(id: number) { this.save(this.list().map(x => ({ ...x, isDefault: x.id === id }))); }
}
