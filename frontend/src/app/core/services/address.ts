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
    this.reload();
  }
  private reload() {
    this.http.get<Address[]>(`${API.base}/addresses`).subscribe({ next: l => this.list.set(l), error: () => {} });
  }

  async add(a: Draft): Promise<void> {
    await firstValueFrom(this.http.post(`${API.base}/addresses`, a));
    this.reload();
  }
  async update(id: number, a: Draft): Promise<void> {
    await firstValueFrom(this.http.put(`${API.base}/addresses/${id}`, a));
    this.reload();
  }
  async remove(id: number): Promise<void> {
    this.list.set(this.list().filter(x => x.id !== id));
    await firstValueFrom(this.http.delete(`${API.base}/addresses/${id}`));
    this.reload();
  }
  async setDefault(id: number): Promise<void> {
    this.list.set(this.list().map(x => ({ ...x, isDefault: x.id === id })));
    await firstValueFrom(this.http.post(`${API.base}/addresses/${id}/default`, {}));
    this.reload();
  }
}