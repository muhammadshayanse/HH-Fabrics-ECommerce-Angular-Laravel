import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AdminAuthService } from '../../core/services/admin-auth';
import { AdminBadges } from '../../core/services/admin-badges';

interface NavLink { badge?: string[]; label: string; link: string; query?: Record<string, string>; exact?: boolean; }
interface NavItem { badge?: string[]; key: string; label: string; icon: string; link?: string; query?: Record<string, string>; exact?: boolean; match?: string[]; children?: NavLink[]; }

const ALERTS = [
  { k: 'orders', icon: 'receipt_long', text: 'New orders to confirm', link: '/admin/orders' },
  { k: 'payments', icon: 'payments', text: 'Payments to verify', link: '/admin/orders' },
  { k: 'returns', icon: 'assignment_return', text: 'Return requests pending', link: '/admin/returns' },
  { k: 'reviews', icon: 'star', text: 'Reviews to moderate', link: '/admin/reviews' },
  { k: 'messages', icon: 'mail', text: 'New messages', link: '/admin/messages' },
  { k: 'leads', icon: 'storefront', text: 'New wholesale inquiries', link: '/admin/wholesale' },
];
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgTemplateOutlet],
  template: `
<ng-template #nav>
  <nav aria-label="Admin navigation" class="flex flex-col gap-1">
    @for (it of items; track it.key) {
      @if (it.children) {
        <div>
          <button type="button" (click)="toggle(it)" [attr.aria-expanded]="isOpen(it)"
            class="w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded-sm text-light-on-primary-container hover:bg-light-primary-container font-label text-label-md cursor-pointer">
            <span class="flex items-center gap-gutter-sm"><span class="material-symbols-outlined text-title-lg">{{ it.icon }}</span><span>{{ it.label }}</span>@if (n(it.badge) > 0) { <span class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-error text-white font-label text-label-sm">{{ n(it.badge) }}</span> }</span>
            <span class="material-symbols-outlined text-body-md transition-transform" [class.rotate-180]="isOpen(it)">expand_more</span>
          </button>
          @if (isOpen(it)) {
            <div class="mt-1 ml-4 pl-3 border-l border-light-primary-container flex flex-col gap-1">
              @for (c of it.children; track c.label) {
                <a [routerLink]="c.link" [queryParams]="c.query ?? null"
                   routerLinkActive="bg-accent text-on-accent" [routerLinkActiveOptions]="opts(true)"
                   class="flex items-center justify-between gap-2 px-gutter-sm py-1.5 rounded-sm text-light-on-primary-container hover:bg-light-primary-container font-label text-label-sm transition-colors"><span>{{ c.label }}</span>@if (n(c.badge) > 0) { <span class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-error text-white font-label text-label-sm">{{ n(c.badge) }}</span> }</a>
              }
            </div>
          }
        </div>
      } @else {
        <a [routerLink]="it.link" [queryParams]="it.query ?? null" routerLinkActive="bg-accent text-on-accent" [routerLinkActiveOptions]="opts(!!it.exact)"
           class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm text-light-on-primary-container hover:bg-light-primary-container font-label text-label-md transition-colors">@if (n(it.badge) > 0) { <span class="order-last ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-error text-white font-label text-label-sm">{{ n(it.badge) }}</span> }
          <span class="material-symbols-outlined text-title-lg">{{ it.icon }}</span><span>{{ it.label }}</span>
        </a>
      }
    }
  </nav>
</ng-template>

<ng-template #brand>
  <div class="flex items-center gap-gutter-sm pb-gutter-md border-b border-light-primary-container">
    <img src="/logo-mark.webp" alt="HH Fabrics" width="50" height="36" class="block w-[50px] h-9 rounded-sm object-cover border border-taupe-gold/60 bg-light-primary-container">
    <div>
      <span class="font-headline text-title-lg text-light-on-primary block">HH Fabrics</span>
      <span class="font-label text-label-sm uppercase text-taupe-gold">Admin Portal</span>
    </div>
  </div>
</ng-template>

<div class="flex min-h-screen bg-light-surface">
  <aside class="hidden lg:flex w-64 shrink-0 sticky top-0 h-screen overflow-y-auto admin-sidebar-scroll bg-light-primary text-light-on-primary flex-col justify-between border-r border-light-primary-container">
    <div class="p-gutter-lg flex flex-col gap-gutter-lg">
      <ng-container [ngTemplateOutlet]="brand" />
      <ng-container [ngTemplateOutlet]="nav" />
    </div>
    <div class="p-gutter-lg border-t border-light-primary-container font-label text-label-sm text-light-on-primary-container">Ghousia Market &middot; Karachi</div>
  </aside>

  @if (drawer()) {
    <div class="fixed inset-0 z-50 lg:hidden">
      <button type="button" aria-label="Close menu" class="absolute inset-0 bg-black/50" (click)="drawer.set(false)"></button>
      <aside class="absolute left-0 top-0 h-full w-72 max-w-[85%] overflow-y-auto admin-sidebar-scroll bg-light-primary text-light-on-primary p-gutter-lg flex flex-col gap-gutter-lg">
        <ng-container [ngTemplateOutlet]="brand" />
        <ng-container [ngTemplateOutlet]="nav" />
      </aside>
    </div>
  }

  <div class="flex-1 min-w-0 flex flex-col">
    <header class="sticky top-0 z-30 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg lg:px-gutter-xl flex items-center justify-between gap-gutter-md">
      <div class="flex items-center gap-gutter-sm flex-1 max-w-md">
        <button type="button" aria-label="Open menu" class="lg:hidden w-11 h-11 -ml-2 rounded-full flex items-center justify-center hover:bg-light-surface-container-low" (click)="drawer.set(true)">
          <span class="material-symbols-outlined">menu</span>
        </button>
        <span class="material-symbols-outlined text-[20px] text-light-on-surface-variant hidden sm:inline">search</span>
        <input type="search" placeholder="Search orders, SKUs, customers..." class="admin-search-input hidden sm:block w-full border-0 bg-transparent font-body text-body-md text-light-on-surface placeholder:text-light-outline">
      </div>
      <div class="flex items-center gap-gutter-md">
        <a routerLink="/" class="inline-flex items-center gap-1 px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary"><span class="material-symbols-outlined text-[18px]">storefront</span><span class="hidden sm:inline">Store</span></a>
        <div class="relative">
          <button type="button" aria-label="Notifications" [attr.aria-expanded]="bell()" (click)="bell.set(!bell())" class="relative w-11 h-11 rounded-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low">
            <span class="material-symbols-outlined text-[22px]">notifications</span>
            @if (total() > 0) { <span class="absolute top-1 right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-error text-white font-label text-label-sm leading-none">{{ total() > 99 ? '99+' : total() }}</span> }
          </button>
          @if (bell()) {
            <button type="button" aria-label="Close notifications" class="fixed inset-0 z-40 cursor-default" (click)="bell.set(false)"></button>
            <div class="fixed left-2 right-2 top-[68px] sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-80 z-50 bg-light-surface-container-lowest border border-light-outline-variant rounded shadow-lg">
              <p class="px-gutter-md py-gutter-sm border-b border-light-outline-variant font-label text-label-lg">Needs your attention</p>
              @for (a of alerts(); track a.k) {
                <a [routerLink]="a.link" (click)="bell.set(false)" class="flex items-center gap-gutter-md px-gutter-md min-h-[52px] hover:bg-light-surface-container-low border-b border-light-outline-variant last:border-0">
                  <span class="material-symbols-outlined text-[20px] text-light-secondary">{{ a.icon }}</span>
                  <span class="flex-1 font-body text-body-md">{{ a.text }}</span>
                  <span class="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full bg-error text-white font-label text-label-sm">{{ a.n }}</span>
                </a>
              } @empty {
                <p class="px-gutter-md py-gutter-lg font-body text-body-md text-light-on-surface-variant">You are all caught up.</p>
              }
            </div>
          }
        </div>
        <div class="flex items-center gap-gutter-sm">
          <img src="/logo-mark.webp" alt="HH Fabrics" width="50" height="36" class="block h-9 w-auto rounded-sm object-cover border border-taupe-gold/60 bg-light-primary-container">
          <span class="hidden sm:inline font-label text-label-md text-light-on-surface">{{ name() }}</span>
        </div>
        <button type="button" (click)="logout()" class="inline-flex items-center gap-1 px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">
          <span class="material-symbols-outlined text-[18px]">logout</span><span class="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
    <main class="flex-1 p-gutter-lg lg:p-gutter-xl"><router-outlet /></main>
  </div>
</div>`,
})
export class AdminLayout {
  private auth = inject(AdminAuthService);
  private badges = inject(AdminBadges);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  bell = signal(false);
  alerts() { const c = this.badges.counts(); return ALERTS.filter(a => (c[a.k] ?? 0) > 0).map(a => ({ ...a, n: c[a.k] })); }
  total() { return this.alerts().reduce((s, a) => s + a.n, 0); }
  drawer = signal(false);
  private url = signal(this.router.url);
  private openMap = signal<Record<string, boolean>>({});

  items: NavItem[] = [
    { key: 'dash', label: 'Dashboard', icon: 'dashboard', link: '/admin', exact: true },
    { key: 'orders', label: 'Orders', icon: 'receipt_long', link: '/admin/orders', badge: ['orders'] },
    { key: 'products', label: 'Products', icon: 'checkroom', match: ['/admin/products', '/admin/categories'], children: [
      { label: 'All Products', link: '/admin/products' },
      { label: 'Add New Product', link: '/admin/products/new' },
      { label: 'Categories', link: '/admin/categories' },
      { label: 'Subcategories', link: '/admin/categories', query: { tab: 'subcategories' } },
      { label: 'Product Attributes', link: '/admin/categories', query: { tab: 'attributes' } },
      { label: 'Colors', link: '/admin/categories', query: { tab: 'colors' } },
    ] },
    { key: 'inventory', label: 'Inventory', icon: 'inventory_2', match: ['/admin/inventory'], children: [
      { label: 'Stock Overview', link: '/admin/inventory' },
      { label: 'Stock Adjustments', link: '/admin/inventory', query: { tab: 'adjustments' } },
      { label: 'Low Stock', link: '/admin/inventory', query: { tab: 'low-stock' } },
      { label: 'Warehouses', link: '/admin/inventory', query: { tab: 'warehouses' } },
    ] },
    { key: 'customers', label: 'Customers', icon: 'group', link: '/admin/customers' },
    { key: 'returns', label: 'Returns', icon: 'assignment_return', link: '/admin/returns', badge: ['returns'] },
    { key: 'shipments', label: 'Shipments', icon: 'local_shipping', link: '/admin/shipments' },
    { key: 'coupons', label: 'Coupons & Discounts', icon: 'sell', link: '/admin/coupons' },
    { key: 'reviews', label: 'Reviews', icon: 'star', link: '/admin/reviews', badge: ['reviews'] },
    { key: 'reports', label: 'Reports & Analytics', icon: 'bar_chart', link: '/admin/reports' },
    { key: 'content', label: 'Website Content', icon: 'web', match: ['/admin/banners', '/admin/pages'], children: [
      { label: 'Banners & Homepage', link: '/admin/banners' },
      { label: 'Pages & Policies', link: '/admin/pages' },
    ] },
    { key: 'support', label: 'Support Messages', icon: 'mail', badge: ['messages', 'leads'], match: ['/admin/messages', '/admin/wholesale'], children: [
      { label: 'Contact & Swatch', link: '/admin/messages', badge: ['messages'] },
      { label: 'Wholesale Inquiries', link: '/admin/wholesale', badge: ['leads'] },
    ] },
    { key: 'users', label: 'Users & Roles', icon: 'admin_panel_settings', link: '/admin/users', exact: true },
    { key: 'settings', label: 'Settings', icon: 'settings', link: '/admin/settings' },
    { key: 'logs', label: 'Activity Logs', icon: 'history', link: '/admin/users', query: { tab: 'activity' }, exact: true },
  ];

  constructor() {
    this.markFromUrl(); this.badges.start();
    this.destroyRef.onDestroy(() => this.badges.stop());
    this.router.events.pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed()).subscribe(() => {
      this.url.set(this.router.url);
      this.markFromUrl(); this.badges.refresh();
      this.drawer.set(false); this.bell.set(false);
    });
  }

  private markFromUrl() {
    const m = /^\/admin\/orders\/([^/?#]+)/.exec(this.router.url);
    if (m) this.badges.markSeen(decodeURIComponent(m[1]));
  }

  opts(exact: boolean) {
    return exact
      ? { paths: 'exact' as const, queryParams: 'exact' as const, fragment: 'ignored' as const, matrixParams: 'ignored' as const }
      : { paths: 'subset' as const, queryParams: 'ignored' as const, fragment: 'ignored' as const, matrixParams: 'ignored' as const };
  }

  isOpen(it: NavItem) {
    const v = this.openMap()[it.key];
    if (v !== undefined) return v;
    const u = this.url().split('?')[0];
    return (it.match ?? []).some(p => u.startsWith(p));
  }
  toggle(it: NavItem) { this.openMap.update(m => ({ ...m, [it.key]: !this.isOpen(it) })); }

  n(keys?: string[]) { const c = this.badges.counts(); return (keys ?? []).reduce((a, k) => a + (c[k] ?? 0), 0); }
  name() { return this.auth.user()?.name ?? 'Admin'; }
  initials() { return (this.name().split(/\s+/).map(w => w[0] ?? '').join('').slice(0, 2) || 'A').toUpperCase(); }

  logout() { this.auth.logout(); this.router.navigateByUrl('/admin/login'); }
}