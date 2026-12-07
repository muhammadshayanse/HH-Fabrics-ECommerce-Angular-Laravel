import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';
import { AdminOrderStatus } from '../mock/admin-mock';

export type ReportPeriod = '7d' | '30d' | 'quarter';

export interface DashboardData {
  totalOrders: number; openOrders: number; sales: number; paymentsToVerify: number;
  recentOrders: { id: string; customer: string; city: string; status: AdminOrderStatus; total: number; createdAt: string }[];
  byStatus: { status: string; count: number }[];
  needsAttention: { orderNo: string | null; method: string; total: number }[];
  badges: { returns: number; reviews: number; messages: number; leads: number };
}

export interface ReportRow { key: string; label: string; orders: number; share: number; }
export interface ReportData {
  period: ReportPeriod; unit: string; revenue: number; orders: number; suits: number; avgOrder: number; codShare: number; returnRate: number;
  series: { label: string; value: number }[];
  lines: { name: string; category: string; suits: number; revenue: number; share: number }[];
  methods: ReportRow[]; statuses: ReportRow[];
}

export interface CustomerRow {
  id: number; name: string; phone: string; email: string | null; city: string;
  orders: number; spent: number; joinedAt: string | null; lastLoginAt: string | null; blocked: boolean;
}
export interface CustomerDetail extends CustomerRow {
  orderList: { id: string; status: AdminOrderStatus; total: number; createdAt: string | null }[];
}

// Dashboard, Reports aur Customers: asli backend API (admin token interceptor se lagta hai).
@Injectable({ providedIn: 'root' })
export class AdminInsightsApi {
  private http = inject(HttpClient);
  private seq = { dash: 0, report: 0, list: 0, one: 0 };

  loading = signal(false);
  error = signal('');

  dashboard = signal<DashboardData | null>(null);
  report = signal<ReportData | null>(null);

  customers = signal<CustomerRow[]>([]);
  counts = signal({ total: 0, blocked: 0 });
  total = signal(0);
  lastPage = signal(1);
  detail = signal<CustomerDetail | null>(null);

  async loadDashboard() {
    const n = ++this.seq.dash;
    this.loading.set(true); this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<DashboardData>(`${API.base}/admin/dashboard`));
      if (n === this.seq.dash) this.dashboard.set(r);
    } catch (e) { if (n === this.seq.dash) this.error.set(apiError(e)); }
    finally { if (n === this.seq.dash) this.loading.set(false); }
  }

  async loadReport(period: ReportPeriod) {
    const n = ++this.seq.report;
    this.loading.set(true); this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<ReportData>(`${API.base}/admin/reports`, { params: { period } }));
      if (n === this.seq.report) this.report.set(r);
    } catch (e) { if (n === this.seq.report) this.error.set(apiError(e)); }
    finally { if (n === this.seq.report) this.loading.set(false); }
  }

  async loadCustomers(p: { search: string; page: number }) {
    const n = ++this.seq.list;
    this.loading.set(true); this.error.set('');
    let params = new HttpParams().set('page', String(p.page));
    if (p.search.trim()) params = params.set('search', p.search.trim());
    try {
      const r = await firstValueFrom(this.http.get<{
        customers: CustomerRow[]; counts: { total: number; blocked: number }; page: number; lastPage: number; total: number;
      }>(`${API.base}/admin/customers`, { params }));
      if (n !== this.seq.list) return;
      this.customers.set(r.customers); this.counts.set(r.counts);
      this.total.set(r.total); this.lastPage.set(r.lastPage || 1);
    } catch (e) { if (n === this.seq.list) { this.error.set(apiError(e)); this.customers.set([]); } }
    finally { if (n === this.seq.list) this.loading.set(false); }
  }

  async loadCustomer(id: number) {
    const n = ++this.seq.one;
    try {
      const r = await firstValueFrom(this.http.get<CustomerDetail>(`${API.base}/admin/customers/${id}`));
      if (n === this.seq.one) this.detail.set(r);
    } catch (e) { if (n === this.seq.one) { this.detail.set(null); this.error.set(apiError(e)); } }
  }

  /** Error message ya null (kamyabi). */
  async setBlocked(id: number, blocked: boolean): Promise<string | null> {
    const was = this.detail()?.id === id ? this.detail()!.blocked : this.customers().find(c => c.id === id)?.blocked;
    try {
      const r = await firstValueFrom(this.http.post<CustomerRow>(`${API.base}/admin/customers/${id}/block`, { blocked }));
      this.customers.update(l => l.map(c => (c.id === id ? { ...c, blocked: r.blocked } : c)));
      this.detail.update(d => (d && d.id === id ? { ...d, blocked: r.blocked } : d));
      if (was !== undefined && was !== r.blocked) {
        this.counts.update(c => ({ ...c, blocked: Math.max(0, c.blocked + (r.blocked ? 1 : -1)) }));
      }
      return null;
    } catch (e) { return apiError(e); }
  }
}