import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';

export type LeadStatus = 'new' | 'contacted' | 'quoted' | 'won' | 'lost';
export type MsgStatus = 'new' | 'replied' | 'closed';
export const LEAD_STATUSES: LeadStatus[] = ['new', 'contacted', 'quoted', 'won', 'lost'];

export interface WholesaleInquiry {
  id: number; business: string; contact: string; phone: string; email: string; city: string;
  quantity: string; message: string; createdAt: string; status: LeadStatus; note: string;
}
export interface SupportMessage {
  id: number; kind: 'contact' | 'swatch'; name: string; phone: string; email: string; subject: string; message: string;
  address?: string; fabric?: string; createdAt: string; status: MsgStatus; reply: string; repliedAt?: string | null;
}

// Messages (contact + swatch) aur wholesale inquiries: asli backend API.
@Injectable({ providedIn: 'root' })
export class AdminInboxApi {
  private http = inject(HttpClient);
  private seq = { msg: 0, wh: 0 };

  error = signal('');
  messages = signal<SupportMessage[]>([]);
  leads = signal<WholesaleInquiry[]>([]);
  newMessages = computed(() => this.messages().filter(m => m.status === 'new').length);
  newLeads = computed(() => this.leads().filter(l => l.status === 'new').length);

  async loadMessages() {
    const n = ++this.seq.msg;
    this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<{ messages: SupportMessage[] }>(`${API.base}/admin/messages`));
      if (n === this.seq.msg) this.messages.set(r.messages);
    } catch (e) { if (n === this.seq.msg) this.error.set(apiError(e)); }
  }
  async loadWholesale() {
    const n = ++this.seq.wh;
    this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<{ inquiries: WholesaleInquiry[] }>(`${API.base}/admin/wholesale`));
      if (n === this.seq.wh) this.leads.set(r.inquiries);
    } catch (e) { if (n === this.seq.wh) this.error.set(apiError(e)); }
  }

  async updateMessage(m: SupportMessage, patch: { status?: MsgStatus; reply?: string }): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.patch<SupportMessage>(`${API.base}/admin/messages/${m.kind}/${m.id}`, patch));
      this.messages.update(l => l.map(x => (x.kind === m.kind && x.id === m.id ? r : x)));
      return null;
    } catch (e) { return apiError(e); }
  }

  async updateLead(id: number, patch: { status?: LeadStatus; note?: string }): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.patch<WholesaleInquiry>(`${API.base}/admin/wholesale/${id}`, patch));
      this.leads.update(l => l.map(x => (x.id === id ? r : x)));
      return null;
    } catch (e) { await this.loadWholesale(); return apiError(e); }
  }
}