import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';

export interface StaffRow { id: number; name: string; email: string; role: string | null; active: boolean; lastLoginAt: string | null; createdAt: string | null; }
export interface RoleRow { name: string; label: string; description: string; locked: boolean; system: boolean; users: number; permissions: string[]; }
export interface LogRow { id: number; at: string; staff: string; role: string; module: string; action: string; code: string; }
export interface AccountRow { id: number; name: string; phone: string; email: string | null; city: string; orders: number; spent: number; joinedAt: string | null; lastLoginAt: string | null; blocked: boolean; }
export interface PermGroup { group: string; items: { key: string; label: string }[]; }

const GROUPS: PermGroup[] = [
  { group: 'Orders and payments', items: [
    { key: 'orders.view', label: 'View orders' }, { key: 'orders.manage', label: 'Update order status' },
    { key: 'payments.verify', label: 'Verify payments' }, { key: 'shipments.manage', label: 'Manage shipments' } ] },
  { group: 'Catalog and stock', items: [
    { key: 'products.manage', label: 'Manage products' }, { key: 'categories.manage', label: 'Manage categories' },
    { key: 'inventory.view', label: 'View stock' }, { key: 'inventory.adjust', label: 'Adjust stock' } ] },
  { group: 'Customers and after-sales', items: [
    { key: 'customers.view', label: 'View customers' }, { key: 'customers.manage', label: 'Block or unblock customers' },
    { key: 'returns.manage', label: 'Handle returns' }, { key: 'reviews.moderate', label: 'Moderate reviews' } ] },
  { group: 'Marketing and content', items: [
    { key: 'coupons.manage', label: 'Manage coupons' }, { key: 'content.manage', label: 'Edit banners and pages' },
    { key: 'inquiries.view', label: 'View and reply to messages' } ] },
  { group: 'Administration', items: [
    { key: 'dashboard.view', label: 'View dashboard' }, { key: 'reports.view', label: 'View reports' },
    { key: 'audit.view', label: 'View activity logs' }, { key: 'settings.manage', label: 'Change settings' },
    { key: 'users.manage', label: 'Manage staff and roles' } ] },
];

/** Backend ki asli permissions ko groups me baantta hai; naya permission "Other" me aata hai. */
export function permGroups(all: string[]): PermGroup[] {
  const known = new Set(GROUPS.flatMap(g => g.items.map(i => i.key)));
  const out = GROUPS.map(g => ({ group: g.group, items: g.items.filter(i => all.includes(i.key)) })).filter(g => g.items.length);
  const rest = all.filter(k => !known.has(k));
  if (rest.length) out.push({ group: 'Other', items: rest.map(k => ({ key: k, label: k })) });
  return out;
}

// Staff, roles aur activity logs: asli backend API.
@Injectable({ providedIn: 'root' })
export class AdminUsersApi {
  private http = inject(HttpClient);

  staff = signal<StaffRow[]>([]);
  roles = signal<RoleRow[]>([]);
  permissions = signal<string[]>([]);
  logs = signal<LogRow[]>([]);
  modules = signal<string[]>([]);
  logPage = signal(1); logLastPage = signal(1); logTotal = signal(0);
  staffError = signal(''); rolesError = signal(''); logsError = signal('');
  accounts = signal<AccountRow[]>([]); accCounts = signal({ total: 0, blocked: 0 });
  accPage = signal(1); accLastPage = signal(1); accountsError = signal('');

  async loadStaff() {
    this.staffError.set('');
    try { this.staff.set((await firstValueFrom(this.http.get<{ staff: StaffRow[] }>(`${API.base}/admin/staff`))).staff); }
    catch (e) { this.staffError.set(apiError(e)); }
  }
  async loadRoles() {
    this.rolesError.set('');
    try {
      const r = await firstValueFrom(this.http.get<{ roles: RoleRow[]; permissions: string[] }>(`${API.base}/admin/roles`));
      this.roles.set(r.roles); this.permissions.set(r.permissions);
    } catch (e) { this.rolesError.set(apiError(e)); }
  }
  async loadLogs(p: { module: string; search: string; page: number }) {
    this.logsError.set('');
    let params = new HttpParams().set('page', String(p.page));
    if (p.module && p.module !== 'all') params = params.set('module', p.module);
    if (p.search.trim()) params = params.set('search', p.search.trim());
    try {
      const r = await firstValueFrom(this.http.get<{ logs: LogRow[]; modules: string[]; page: number; lastPage: number; total: number }>(`${API.base}/admin/activity-logs`, { params }));
      this.logs.set(r.logs); this.modules.set(r.modules);
      this.logPage.set(r.page); this.logLastPage.set(r.lastPage); this.logTotal.set(r.total);
    } catch (e) { this.logsError.set(apiError(e)); this.logs.set([]); }
  }

  async loadAccounts(p: { search: string; page: number }) {
    this.accountsError.set('');
    let params = new HttpParams().set('page', String(p.page));
    if (p.search.trim()) params = params.set('search', p.search.trim());
    try {
      const r = await firstValueFrom(this.http.get<{ customers: AccountRow[]; counts: { total: number; blocked: number }; page: number; lastPage: number }>(`${API.base}/admin/customers`, { params }));
      this.accounts.set(r.customers); this.accCounts.set(r.counts);
      this.accPage.set(r.page); this.accLastPage.set(r.lastPage);
    } catch (e) { this.accountsError.set(apiError(e)); this.accounts.set([]); }
  }

  /** Neeche ke sab: error message ya null (kamyabi). */
  invite(name: string, email: string, password: string, role: string) {
    return this.run(this.http.post(`${API.base}/admin/staff`, { name: name.trim(), email: email.trim(), password, role }), 'staff');
  }
  setRole(id: number, role: string) { return this.run(this.http.put(`${API.base}/admin/staff/${id}`, { role }), 'staff'); }
  setActive(id: number, active: boolean) { return this.run(this.http.post(`${API.base}/admin/staff/${id}/active`, { active }), 'staff'); }
  saveRole(name: string, permissions: string[]) { return this.run(this.http.put(`${API.base}/admin/roles/${encodeURIComponent(name)}`, { permissions }), 'roles'); }
  deleteRole(name: string) { return this.run(this.http.delete(`${API.base}/admin/roles/${encodeURIComponent(name)}`), 'roles'); }

  async createRole(label: string, description: string): Promise<{ error: string | null; name?: string }> {
    try {
      const r = await firstValueFrom(this.http.post<RoleRow>(`${API.base}/admin/roles`, { label: label.trim(), description: description.trim() || null }));
      await this.loadRoles();
      return { error: null, name: r.name };
    } catch (e) { return { error: apiError(e) }; }
  }

  private async run(req: Observable<unknown>, reload: 'staff' | 'roles'): Promise<string | null> {
    try { await firstValueFrom(req); } catch (e) { return apiError(e); }
    if (reload === 'staff') await Promise.all([this.loadStaff(), this.loadRoles()]); else await this.loadRoles();
    return null;
  }
}