import { Injectable, signal } from '@angular/core';

export type Period = '7d' | '30d' | 'quarter';
export type PayKey = 'cod' | 'ibft' | 'easypaisa' | 'jazzcash';

export interface StoreInfo { name: string; phone: string; email: string; address: string; }
export interface DeliveryRules { freeAbove: number; standard: number; express: number; expressFree: boolean; }
export interface PayMethod { key: PayKey; label: string; enabled: boolean; manual: boolean; accountTitle: string; accountNo: string; }
export interface NotifRule { key: string; label: string; hint: string; enabled: boolean; locked: boolean; }
export interface SettingsState { store: StoreInfo; delivery: DeliveryRules; payments: PayMethod[]; notifs: NotifRule[]; lowStockAt: number; }
export interface Role { id: string; name: string; description: string; perms: string[]; locked: boolean; }
export interface Staff { id: number; name: string; email: string; roleId: string; status: 'active' | 'invited' | 'off'; }
export interface LogEntry { id: number; at: string; staff: string; role: string; module: string; action: string; }
export interface PermGroup { group: string; items: { key: string; label: string }[]; }
export interface Row { key: string; label: string; orders: number; share: number; }
export interface Report {
  revenue: number; orders: number; suits: number; avgOrder: number; codShare: number; returnRate: number; unit: string;
  series: { label: string; value: number }[];
  lines: { name: string; category: string; suits: number; revenue: number; share: number }[];
  methods: Row[]; statuses: Row[];
}

export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+\-\s]{10,16}$/;

export const PERM_GROUPS: PermGroup[] = [
  { group: 'Orders and payments', items: [
    { key: 'orders.view', label: 'View orders' }, { key: 'orders.update', label: 'Update order status' }, { key: 'payments.verify', label: 'Verify payments' } ] },
  { group: 'Catalog and stock', items: [
    { key: 'products.manage', label: 'Manage products' }, { key: 'inventory.adjust', label: 'Adjust stock' } ] },
  { group: 'Customers and after-sales', items: [
    { key: 'customers.view', label: 'View customers' }, { key: 'returns.manage', label: 'Handle returns' }, { key: 'reviews.moderate', label: 'Moderate reviews' } ] },
  { group: 'Marketing and content', items: [
    { key: 'coupons.manage', label: 'Manage coupons' }, { key: 'content.manage', label: 'Edit banners and pages' }, { key: 'messages.reply', label: 'Reply to messages' } ] },
  { group: 'Administration', items: [
    { key: 'reports.view', label: 'View reports' }, { key: 'settings.manage', label: 'Change settings' }, { key: 'users.manage', label: 'Manage staff and roles' } ] },
];
const ALL_PERMS = PERM_GROUPS.flatMap(g => g.items.map(i => i.key));

@Injectable({ providedIn: 'root' })
export class AdminSystem {
  private lid = 100; private sid = 100;
  private actor = { name: 'Hassan Raza', role: 'Owner' };

  // ---------- settings ----------
  settings = signal<SettingsState>({
    store: { name: 'HH Fabrics', phone: '', email: '', address: 'Ghousia Market, Kharadar, Karachi' },
    delivery: { freeAbove: 6000, standard: 250, express: 450, expressFree: false },
    payments: [
      { key: 'cod', label: 'Cash on Delivery', enabled: true, manual: false, accountTitle: '', accountNo: '' },
      { key: 'ibft', label: 'Bank Transfer (IBFT)', enabled: false, manual: true, accountTitle: '', accountNo: '' },
      { key: 'easypaisa', label: 'Easypaisa', enabled: false, manual: true, accountTitle: '', accountNo: '' },
      { key: 'jazzcash', label: 'JazzCash', enabled: false, manual: true, accountTitle: '', accountNo: '' },
    ],
    notifs: [
      { key: 'newOrder', label: 'New order', hint: 'Email when an order is placed.', enabled: true, locked: false },
      { key: 'proof', label: 'Payment proof uploaded', hint: 'Email when a customer uploads proof to verify.', enabled: true, locked: false },
      { key: 'lowStock', label: 'Low stock', hint: 'Email when a colour drops below the limit below.', enabled: true, locked: false },
      { key: 'message', label: 'New contact or swatch message', hint: '', enabled: true, locked: false },
      { key: 'returnReq', label: 'New return request', hint: '', enabled: true, locked: false },
      { key: 'whatsapp', label: 'WhatsApp notifications', hint: 'Needs an approved WhatsApp Business provider. Not available yet.', enabled: false, locked: true },
    ],
    lowStockAt: 10,
  });

  saveSettings(s: SettingsState): string | null {
    const st = s.store, d = s.delivery;
    if (st.phone.trim() && !PHONE.test(st.phone.trim())) return 'Phone number looks wrong. Use digits, spaces, + or - only.';
    if (st.email.trim() && !EMAIL.test(st.email.trim())) return 'Support email is not a valid email address.';
    if (!st.address.trim()) return 'Showroom address cannot be empty.';
    if ([d.freeAbove, d.standard, d.express, s.lowStockAt].some(n => !Number.isFinite(n) || n < 0)) return 'Amounts cannot be negative.';
    if (d.freeAbove < 1) return 'Free delivery limit must be more than zero.';
    if (d.express < d.standard) return 'Express charge cannot be lower than the standard charge.';
    if (!s.payments.some(p => p.enabled)) return 'Keep at least one payment method turned on.';
    const bad = s.payments.find(p => p.enabled && p.manual && !p.accountNo.trim());
    if (bad) return 'Add the account number for ' + bad.label + ' before turning it on.';
    const cur = this.settings(); const ch: string[] = [];
    if (JSON.stringify(cur.store) !== JSON.stringify(st)) ch.push('store info');
    if (JSON.stringify(cur.delivery) !== JSON.stringify(d)) ch.push('delivery charges');
    if (JSON.stringify(cur.payments) !== JSON.stringify(s.payments)) ch.push('payment methods');
    if (JSON.stringify(cur.notifs) !== JSON.stringify(s.notifs) || cur.lowStockAt !== s.lowStockAt) ch.push('notifications');
    if (!ch.length) return 'There are no changes to save.';
    this.settings.set(clone(s));
    this.log('Settings', 'Updated ' + ch.join(', '));
    return null;
  }

  // ---------- roles ----------
  roles = signal<Role[]>([
    { id: 'owner', name: 'Owner', description: 'Full access to everything.', perms: [...ALL_PERMS], locked: true },
    { id: 'dispatch', name: 'Order and Dispatch Manager', description: 'Processes orders, payments and shipping.', locked: false,
      perms: ['orders.view', 'orders.update', 'payments.verify', 'customers.view', 'returns.manage'] },
    { id: 'support', name: 'Customer Support', description: 'Answers customers and handles returns.', locked: false,
      perms: ['orders.view', 'customers.view', 'returns.manage', 'reviews.moderate', 'messages.reply'] },
    { id: 'inventory', name: 'Inventory Manager', description: 'Products and stock.', locked: false,
      perms: ['orders.view', 'products.manage', 'inventory.adjust'] },
    { id: 'editor', name: 'Content Editor', description: 'Banners, pages and coupons.', locked: false,
      perms: ['content.manage', 'coupons.manage', 'reviews.moderate'] },
  ]);
  roleName(id: string) { return this.roles().find(r => r.id === id)?.name ?? 'Unknown'; }

  addRole(name: string, description: string): string | null {
    const n = name.trim();
    if (n.length < 3) return 'Role name must be at least 3 characters.';
    if (this.roles().some(r => r.name.toLowerCase() === n.toLowerCase())) return 'A role with this name already exists.';
    const id = n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (++this.sid);
    this.roles.update(l => [...l, { id, name: n, description: description.trim(), perms: [], locked: false }]);
    this.log('Users', 'Created role ' + n);
    return null;
  }
  savePerms(id: string, perms: string[]): string | null {
    const r = this.roles().find(x => x.id === id);
    if (!r) return 'Role not found.';
    if (r.locked) return 'The Owner role always has full access.';
    this.roles.update(l => l.map(x => (x.id === id ? { ...x, perms: [...perms] } : x)));
    this.log('Users', 'Changed permissions of ' + r.name + ' (' + perms.length + ' allowed)');
    return null;
  }
  removeRole(id: string): string | null {
    const r = this.roles().find(x => x.id === id);
    if (!r) return 'Role not found.';
    if (r.locked) return 'The Owner role cannot be deleted.';
    if (this.staff().some(s => s.roleId === id)) return 'Some staff still use this role. Move them to another role first.';
    this.roles.update(l => l.filter(x => x.id !== id));
    this.log('Users', 'Deleted role ' + r.name);
    return null;
  }

  // ---------- staff ----------
  staff = signal<Staff[]>([
    { id: 1, name: 'Hassan Raza', email: 'hassan@hhfabrics.pk', roleId: 'owner', status: 'active' },
    { id: 2, name: 'Salman Butt', email: 'orders@hhfabrics.pk', roleId: 'dispatch', status: 'active' },
    { id: 3, name: 'Adeel Akram', email: 'support@hhfabrics.pk', roleId: 'support', status: 'active' },
    { id: 4, name: 'Tariq Ahmed', email: 'tariq@hhfabrics.pk', roleId: 'inventory', status: 'active' },
  ]);
  private activeOwners() { return this.staff().filter(s => s.roleId === 'owner' && s.status === 'active').length; }

  invite(name: string, email: string, roleId: string): string | null {
    const n = name.trim(), e = email.trim().toLowerCase();
    if (!n) return 'Enter the staff member name.';
    if (!EMAIL.test(e)) return 'Enter a valid email address.';
    if (this.staff().some(s => s.email.toLowerCase() === e)) return 'This email is already a staff member.';
    if (!this.roles().some(r => r.id === roleId)) return 'Choose a role.';
    this.staff.update(l => [...l, { id: ++this.sid, name: n, email: e, roleId, status: 'invited' }]);
    this.log('Users', 'Invited ' + n + ' as ' + this.roleName(roleId));
    return null;
  }
  setRole(id: number, roleId: string): string | null {
    const s = this.staff().find(x => x.id === id);
    if (!s) return 'Staff member not found.';
    if (s.roleId === roleId) return null;
    if (s.roleId === 'owner' && s.status === 'active' && this.activeOwners() === 1) return 'There must be at least one active Owner.';
    this.staff.update(l => l.map(x => (x.id === id ? { ...x, roleId } : x)));
    this.log('Users', 'Changed role of ' + s.name + ' to ' + this.roleName(roleId));
    return null;
  }
  toggleStaff(id: number): string | null {
    const s = this.staff().find(x => x.id === id);
    if (!s) return 'Staff member not found.';
    if (s.status === 'invited') {
      this.staff.update(l => l.filter(x => x.id !== id));
      this.log('Users', 'Cancelled invite for ' + s.name); return null;
    }
    if (s.status === 'active' && s.roleId === 'owner' && this.activeOwners() === 1) return 'The last active Owner cannot be switched off.';
    const next = s.status === 'active' ? 'off' : 'active';
    this.staff.update(l => l.map(x => (x.id === id ? { ...x, status: next } : x)));
    this.log('Users', (next === 'off' ? 'Switched off ' : 'Switched on ') + s.name);
    return null;
  }

  // ---------- activity log ----------
  logs = signal<LogEntry[]>([
    { id: 5, at: '2026-12-02T14:10:00', staff: 'Tariq Ahmed', role: 'Inventory Manager', module: 'Inventory', action: 'Added +45 m to PWW-WHT-45 (new thaan arrival)' },
    { id: 4, at: '2026-12-02T11:45:00', staff: 'Hassan Raza', role: 'Owner', module: 'Settings', action: 'Updated showroom address to Ghousia Market, Kharadar, Karachi' },
    { id: 3, at: '2026-12-02T10:20:00', staff: 'Salman Butt', role: 'Order and Dispatch Manager', module: 'Orders', action: 'Marked order HH-2026-0003 as shipped (tracking added)' },
    { id: 2, at: '2026-12-01T18:15:00', staff: 'Hassan Raza', role: 'Owner', module: 'Products', action: 'Added 7 colour variants to Premium Wash and Wear' },
    { id: 1, at: '2026-12-01T12:05:00', staff: 'Adeel Akram', role: 'Customer Support', module: 'Returns', action: 'Approved a return request within the 7-day window' },
  ]);
  private log(module: string, action: string) {
    this.logs.update(l => [{ id: ++this.lid, at: new Date().toISOString(), staff: this.actor.name, role: this.actor.role, module, action }, ...l]);
  }

  // ---------- reports (sample data until the backend exists) ----------
  report(p: Period): Report {
    const cfg = {
      '7d': { target: 352000, n: 7, step: 1, unit: 'day' },
      '30d': { target: 1482500, n: 30, step: 1, unit: 'day' },
      'quarter': { target: 4310000, n: 13, step: 7, unit: 'week' },
    }[p];
    const w = Array.from({ length: cfg.n }, (_, i) => 1 + ((i * 7 + 3) % 11) / 10);
    const sum = w.reduce((a, b) => a + b, 0);
    let left = cfg.target;
    const series = w.map((x, i) => {
      const v = i === cfg.n - 1 ? left : Math.round(cfg.target * x / sum);
      left -= v;
      const d = new Date(); d.setDate(d.getDate() - (cfg.n - 1 - i) * cfg.step);
      return { label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), value: v };
    });
    const orders = Math.round(cfg.target / 4750);
    const names = ['Bristol Textured', 'Fantasy Latha', 'Four Season'], prices = [4850, 4600, 4791];
    const revs = this.split(cfg.target, [0.4187, 0.3227, 0.2586]);
    const lines = names.map((name, i) => ({ name, category: 'Wash & Wear', suits: Math.round(revs[i] / prices[i]), revenue: revs[i], share: Math.round(revs[i] / cfg.target * 1000) / 10 }));
    const mk = (keys: [string, string][], shares: number[]): Row[] => {
      const c = this.split(orders, shares);
      return keys.map((k, i) => ({ key: k[0], label: k[1], orders: c[i], share: Math.round(c[i] / orders * 1000) / 10 }));
    };
    const methods = mk([['cod', 'Cash on Delivery'], ['ibft', 'Bank Transfer (IBFT)'], ['easypaisa', 'Easypaisa'], ['jazzcash', 'JazzCash']], [0.74, 0.12, 0.08, 0.06]);
    const statuses = mk([['delivered', 'Delivered'], ['shipped', 'Shipped'], ['packed', 'Packed'], ['confirmed', 'Confirmed'], ['placed', 'Placed'], ['cancelled', 'Cancelled']],
      [0.62, 0.14, 0.08, 0.06, 0.05, 0.05]);
    return {
      revenue: cfg.target, orders, suits: lines.reduce((a, l) => a + l.suits, 0), avgOrder: Math.round(cfg.target / orders),
      codShare: methods[0].share, returnRate: 1.9, unit: cfg.unit, series, lines, methods, statuses,
    };
  }
  private split(total: number, shares: number[]) {
    let left = total;
    return shares.map((s, i) => { const v = i === shares.length - 1 ? left : Math.round(total * s); left -= v; return v; });
  }
}