import { Injectable, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { AuthService } from './auth';

export interface Address { id: number; label: string; fullName: string; phone: string; city: string; address: string; isDefault: boolean; }
type Draft = Omit<Address, 'id' | 'isDefault'>;

@Injectable({ providedIn: 'root' })
export class AddressService {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private auth = inject(AuthService);
  private http = inject(HttpClient);
  private uid = computed(() => this.auth.user()?.id ?? 0);
  list = signal<Address[]>([]);

  constructor() {
    effect(() => { const id = this.uid(); untracked(() => this.init(id)); });
  }

  private init(id: number) {
    if (!id || !this.browser) { this.list.set([]); return; }
    if (API.mockAuth) { this.list.set(this.loadLocal(id)); return; }
    this.reload();
  }
  private reload() {
    this.http.get<Address[]>(`${API.base}/addresses`).subscribe({ next: l => this.list.set(l), error: () => {} });
  }

  async add(a: Draft): Promise<void> {
    if (API.mockAuth) { const l = this.list(); this.saveLocal([...l, { ...a, id: Date.now(), isDefault: l.length === 0 }]); return; }
    await firstValueFrom(this.http.post(`${API.base}/addresses`, a));
    this.reload();
  }
  async update(id: number, a: Draft): Promise<void> {
    if (API.mockAuth) { this.saveLocal(this.list().map(x => (x.id === id ? { ...x, ...a } : x))); return; }
    await firstValueFrom(this.http.put(`${API.base}/addresses/${id}`, a));
    this.reload();
  }
  async remove(id: number): Promise<void> {
    if (API.mockAuth) {
      let l = this.list().filter(x => x.id !== id);
      if (l.length && !l.some(x => x.isDefault)) l = l.map((x, i) => ({ ...x, isDefault: i === 0 }));
      this.saveLocal(l); return;
    }
    this.list.set(this.list().filter(x => x.id !== id));
    await firstValueFrom(this.http.delete(`${API.base}/addresses/${id}`));
    this.reload();
  }
  async setDefault(id: number): Promise<void> {
    if (API.mockAuth) { this.saveLocal(this.list().map(x => ({ ...x, isDefault: x.id === id }))); return; }
    this.list.set(this.list().map(x => ({ ...x, isDefault: x.id === id })));
    await firstValueFrom(this.http.post(`${API.base}/addresses/${id}/default`, {}));
    this.reload();
  }

  // ---- mock (sirf API.mockAuth = true) ----
  private loadLocal(id: number): Address[] {
    try { return JSON.parse(localStorage.getItem('hh_addr_' + id) ?? '[]'); } catch { return []; }
  }
  private saveLocal(l: Address[]) {
    this.list.set(l);
    try { localStorage.setItem('hh_addr_' + this.uid(), JSON.stringify(l)); } catch { /* ignore */ }
  }
}