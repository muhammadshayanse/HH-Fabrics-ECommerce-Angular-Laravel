import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';

export type PayKey = 'cod' | 'ibft' | 'easypaisa' | 'jazzcash';
export interface StoreInfo { name: string; tagline: string; phone: string; whatsapp: string; email: string; address: string; hours: string; }
export interface DeliveryRules { freeAbove: number; standard: number; express: number; expressFree: boolean; standardDays: string; expressDays: string; }
export interface PayMethod { key: PayKey; label: string; enabled: boolean; manual: boolean; accountTitle: string; accountNo: string; }
export interface NotifRule { key: string; label: string; hint: string; enabled: boolean; locked: boolean; }
export interface SettingsState { store: StoreInfo; delivery: DeliveryRules; payments: PayMethod[]; notifs: NotifRule[]; lowStockAt: number; }

export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

export const BLANK_SETTINGS: SettingsState = {
  store: { name: '', tagline: '', phone: '', whatsapp: '', email: '', address: '', hours: '' },
  delivery: { freeAbove: 6000, standard: 250, express: 450, expressFree: false, standardDays: '3-5', expressDays: '1-2' },
  payments: [], notifs: [], lowStockAt: 5,
};

// Store settings: asli backend API (checkout aur public site isi se chalte hain).
@Injectable({ providedIn: 'root' })
export class AdminSettingsApi {
  private http = inject(HttpClient);
  settings = signal<SettingsState | null>(null);

  /** Error message ya null (kamyabi). */
  async load(): Promise<string | null> {
    try { this.settings.set(await firstValueFrom(this.http.get<SettingsState>(`${API.base}/admin/settings`))); return null; }
    catch (e) { return apiError(e); }
  }

  async save(s: SettingsState): Promise<string | null> {
    try { this.settings.set(await firstValueFrom(this.http.put<SettingsState>(`${API.base}/admin/settings`, s))); return null; }
    catch (e) { return apiError(e); }
  }
}