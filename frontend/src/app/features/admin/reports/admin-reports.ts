import { Component, computed, inject, signal } from '@angular/core';
import { AdminInsightsApi, ReportData, ReportPeriod } from '../../../core/services/admin-insights';
import { AdminPageHeader } from '../shared/page-header';
import { AdminStatCard } from '../shared/stat-card';
import { rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-reports',
  imports: [AdminPageHeader, AdminStatCard],
  template: `
<app-admin-page-header title="Reports &amp; analytics" eyebrow="Insights" subtitle="Live figures from your orders. Cancelled orders are not counted as sales.">
  @for (p of periods; track p.key) {
    <button type="button" (click)="setPeriod(p.key)" [attr.aria-pressed]="period() === p.key"
      class="px-gutter-md h-10 rounded-sm border font-label text-label-md transition-colors"
      [class]="period() === p.key ? 'bg-light-primary text-light-on-primary border-light-primary' : 'border-light-outline-variant hover:border-light-primary'">{{ p.label }}</button>
  }
</app-admin-page-header>

@if (api.error()) {
  <div role="alert" class="mb-gutter-lg rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md flex items-center justify-between gap-gutter-md">
    <span>{{ api.error() }}</span>
    <button type="button" (click)="setPeriod(period())" class="px-gutter-md h-9 rounded-sm border border-error font-label text-label-md">Retry</button>
  </div>
}

@if (api.report()) {
<div [class.opacity-60]="api.loading()">
<div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md mb-gutter-lg">
  <app-admin-stat-card label="Gross sales" [value]="rs(d().revenue)" [hint]="d().orders + ' orders'" icon="payments" />
  <app-admin-stat-card label="Suits sold" [value]="d().suits" [hint]="'Average order ' + rs(d().avgOrder)" icon="checkroom" />
  <app-admin-stat-card label="Cash on delivery" [value]="d().codShare + '%'" hint="Share of orders" icon="local_shipping" />
  <app-admin-stat-card label="Returns and exchanges" [value]="d().returnRate + '%'" hint="Requests vs orders in this period" icon="assignment_return" />
</div>

<section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg mb-gutter-lg">
  <div class="flex items-center justify-between mb-gutter-md">
    <h2 class="font-headline text-title-lg">Sales per {{ d().unit }}</h2>
    <span class="font-label text-label-sm text-light-on-surface-variant">Total {{ rs(d().revenue) }}</span>
  </div>
  <div class="flex items-end gap-[2px] h-48" role="img" [attr.aria-label]="'Sales per ' + d().unit + ', total ' + rs(d().revenue)">
    @for (b of d().series; track $index) {
      <div class="flex-1 min-w-[3px] rounded-t-sm bg-light-primary/80 hover:bg-light-primary" [style.height.%]="h(b.value)" [title]="b.label + ': ' + rs(b.value)"></div>
    }
  </div>
  <div class="flex justify-between mt-2 font-label text-label-sm text-light-on-surface-variant">
    <span>{{ d().series[0].label }}</span><span>{{ d().series[d().series.length - 1].label }}</span>
  </div>
</section>

<div class="grid lg:grid-cols-3 gap-gutter-lg mb-gutter-lg">
  <section class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
    <h2 class="font-headline text-title-lg p-gutter-lg pb-gutter-sm">Top fabric lines</h2>
    <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[520px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Collection</th><th class="px-gutter-lg py-gutter-sm">Category</th>
        <th class="px-gutter-lg py-gutter-sm text-right">Suits sold</th><th class="px-gutter-lg py-gutter-sm text-right">Revenue</th></tr></thead>
      <tbody>
        @for (l of d().lines; track l.name) {
          <tr class="border-t border-light-outline-variant">
            <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ l.name }}</td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ l.category }}</td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm text-right tabular-nums">{{ l.suits }}</td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm text-right tabular-nums">{{ rs(l.revenue) }} <span class="text-light-on-surface-variant">({{ l.share }}%)</span></td>
          </tr>
        } @empty {
          <tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center text-light-on-surface-variant">No sales in this period.</td></tr>
        }
      </tbody></table></div>
  </section>

  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
    <h2 class="font-headline text-title-lg">Payment methods</h2>
    @for (m of d().methods; track m.key) {
      <div>
        <div class="flex justify-between font-body text-body-sm"><span>{{ m.label }}</span><span class="tabular-nums">{{ m.orders }} &middot; {{ m.share }}%</span></div>
        <div class="h-2 rounded-full bg-light-surface-container mt-1"><div class="h-2 rounded-full bg-light-primary" [style.width.%]="m.share"></div></div>
      </div>
    }
  </section>
</div>

<section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg mb-gutter-lg">
  <h2 class="font-headline text-title-lg mb-gutter-md">Orders by status</h2>
  <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
    @for (s of d().statuses; track s.key) {
      <div>
        <div class="flex justify-between font-body text-body-sm"><span>{{ s.label }}</span><span class="tabular-nums">{{ s.orders }} &middot; {{ s.share }}%</span></div>
        <div class="h-2 rounded-full bg-light-surface-container mt-1"><div class="h-2 rounded-full" [class]="s.key === 'cancelled' ? 'bg-error' : 'bg-taupe-gold'" [style.width.%]="s.share"></div></div>
      </div>
    }
  </div>
</section>
</div>

<div class="p-gutter-md rounded-sm bg-taupe-gold/25 font-body text-body-sm flex gap-gutter-sm">
  <span class="material-symbols-outlined text-[20px]">info</span>
  <span>These are sales figures, not profit. Profit needs product cost, expenses, refunds and shipping costs to be recorded first.</span>
</div>
} @else if (api.loading()) {
  <p class="font-body text-body-md text-light-on-surface-variant">Loading report...</p>
}`,
})
export class AdminReports {
  api = inject(AdminInsightsApi);
  rs = rs;
  periods: { key: ReportPeriod; label: string }[] = [
    { key: '7d', label: 'Last 7 days' }, { key: '30d', label: 'Last 30 days' }, { key: 'quarter', label: 'This quarter' },
  ];
  period = signal<ReportPeriod>('30d');
  d = computed(() => this.api.report() as ReportData);
  private max = computed(() => Math.max(...(this.api.report()?.series.map(p => p.value) ?? [0]), 1));

  constructor() {
    this.api.report.set(null);
    this.api.loadReport(this.period());
  }

  setPeriod(p: ReportPeriod) { this.period.set(p); this.api.loadReport(p); }
  h(v: number) { return Math.max(4, Math.round(v / this.max() * 100)); }
}