import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order';
import { ToastService } from '../../../core/services/toast';

const WINDOW_DAYS = 7;

@Component({
  selector: 'app-return-request',
  imports: [RouterLink],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div class="flex flex-col gap-gutter-xs">
    <a [routerLink]="['/account/orders', no]" class="font-label text-label-md text-light-secondary hover:underline flex items-center gap-1">
      <span class="material-symbols-outlined text-title-md">arrow_back</span>
      <span>Back to Order #{{ no }}</span>
    </a>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">Return &amp; Exchange Request</h1>
  </div>

  <div class="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
    <div class="xl:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-md">
      <span class="font-label text-label-sm uppercase text-light-secondary">7-Day Exchange Policy</span>
      <h2 class="font-headline text-headline-md text-light-on-surface">Simple, honest exchanges</h2>
      <ul class="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
        <li>&bull; Eligible within 7 days of delivery.</li>
        <li>&bull; Fabric must be uncut, unopened, and unwashed in its original linen wrapping.</li>
        <li>&bull; Refunds are issued via Bank Transfer (IBFT), Easypaisa, or JazzCash within 3 working days.</li>
      </ul>
    </div>

    <div class="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl flex flex-col gap-gutter-md">
      @if (!order()) {
        <p class="font-body text-body-md">We could not find this order.</p>
      } @else if (order()!.returnRequest) {
        <p class="font-body text-body-md">A request for this order was already sent. We will contact you on WhatsApp.</p>
      } @else if (order()!.status !== 'delivered') {
        <p class="font-body text-body-md">This option appears once your order is delivered.</p>
      } @else if (expired()) {
        <p class="font-body text-body-md">The 7-day exchange window for this order has ended. Please contact us on WhatsApp for help.</p>
      } @else {
        <form (submit)="submit($event, f)" #f class="flex flex-col gap-gutter-md">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label class="flex flex-col gap-1">
              <span class="font-label text-body-sm text-light-on-surface">Order Number</span>
              <input type="text" readonly [value]="no" class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-low font-body text-body-md tabular-nums">
            </label>
            <label class="flex flex-col gap-1">
              <span class="font-label text-body-sm text-light-on-surface">Request Type</span>
              <select name="type" class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md">
                <option value="exchange|another shade">Exchange for another shade</option>
                <option value="exchange|another fabric">Exchange for another fabric</option>
                <option value="return|refund">Return for refund (IBFT / Easypaisa / JazzCash)</option>
              </select>
            </label>
          </div>

          <label class="flex flex-col gap-1">
            <span class="font-label text-body-sm text-light-on-surface">Reason</span>
            <select name="reason" required class="min-h-[44px] px-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md">
              <option value="">Select a reason</option>
              <option>Prefer a different shade</option>
              <option>Ordered wrong suit length</option>
              <option>Received wrong item</option>
              <option>Weaving defect</option>
            </select>
          </label>

          <label class="flex flex-col gap-1">
            <span class="font-label text-body-sm text-light-on-surface">Details &amp; Preferred Replacement</span>
            <textarea name="note" rows="4" placeholder="e.g. Exchange Fantasy Latha Cream for Navy..." class="p-gutter-md rounded-sm border border-light-outline-variant bg-light-surface font-body text-body-md"></textarea>
          </label>

          <label class="flex items-center gap-gutter-xs">
            <input type="checkbox" name="confirm" required class="rounded-sm border-light-outline text-light-primary focus:ring-0">
            <span class="font-body text-body-sm text-light-on-surface-variant">I confirm the fabric is uncut, unopened, and unwashed.</span>
          </label>

          <button type="submit" class="self-start min-h-[48px] px-gutter-xl rounded-sm bg-light-primary text-light-on-primary border border-taupe-gold/70 font-label text-label-lg hover:bg-light-primary-container">
            Submit Request
          </button>
        </form>
      }
    </div>
  </div>
</div>
  `,
})
export class ReturnRequest {
  private orders = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);
  no = inject(ActivatedRoute).snapshot.paramMap.get('no') ?? '';

  order = computed(() => this.orders.orders().find(o => o.orderNo === this.no) ?? null);
  expired = computed(() => {
    const d = this.order()?.deliveredAt;
    return !!d && Date.now() - new Date(d).getTime() > WINDOW_DAYS * 86400000;
  });

  busy = false;
  async submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity() || this.busy) return;
    const d = new FormData(f);
    const [type, kind] = String(d.get('type')).split('|');
    const extra = String(d.get('note') ?? '').trim();
    const note = (kind ? 'Preferred: ' + kind + (extra ? '. ' : '') : '') + extra;
    this.busy = true;
    const err = await this.orders.requestReturn(this.no, { type: type as 'exchange' | 'return', reason: String(d.get('reason')), note });
    this.busy = false;
    if (err) { this.toast.error(err); return; }
    this.toast.success('Request sent. We will contact you shortly.');
    this.router.navigate(['/account/orders', this.no]);
  }
}