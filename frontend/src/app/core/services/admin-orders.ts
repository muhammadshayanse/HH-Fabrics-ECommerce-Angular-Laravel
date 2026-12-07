import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { AdminOrderStatus, AdminPaymentStatus } from '../mock/admin-mock';

export interface AdminPaymentView {
  id: number; method: string; amount: number; status: string;
  reference: string | null; notes: string | null; verifiedAt: string | null;
  proofs: { id: number; name: string; size: number }[];
}
export interface AdminOrderView {
  id: string; createdAt: string; customer: string; phone: string; city: string;
  address?: string; email?: string | null; notes?: string | null;
  items: { name: string; sku: string; color: string; length: 'suit' | 'double'; qty: number; price: number }[];
  subtotal: number; deliveryFee: number; discount: number; total: number;
  delivery: string; method: string; paymentStatus: AdminPaymentStatus; status: AdminOrderStatus;
  tracking?: string | null; courier?: string | null;
  rawStatus: string; refundDue: boolean; cancelReason?: string | null; couponCode?: string | null;
  payments?: AdminPaymentView[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = Record<string, any>;

const STATUS: Record<string, AdminOrderStatus> = {
  pending: 'placed', confirmed: 'confirmed', processing: 'confirmed', packed: 'packed',
  shipped: 'shipped', out_for_delivery: 'shipped', delivered: 'delivered', completed: 'delivered', returned: 'delivered', cancelled: 'cancelled',
};
const TO_BACKEND: Record<string, string> = { placed: 'pending' };

function payStatus(method: string, ps: string): AdminPaymentStatus {
  if (ps === 'paid' || ps === 'verified') return 'verified';
  if (ps === 'failed' || ps === 'rejected') return 'failed';
  return method === 'cod' ? 'cod' : 'awaiting';
}

export function apiError(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    if (e.status === 0) return 'Cannot reach the server. Please try again.';
    if (e.status === 403) return e.error?.message ? String(e.error.message) : 'You do not have permission for this action.';
    const errs = e.error?.errors;
    if (errs) { const first = Object.values(errs)[0] as string[] | undefined; if (first?.[0]) return first[0]; }
    if (e.error?.message) return String(e.error.message);
  }
  return 'Something went wrong. Please try again.';
}

export function toView(r: Raw): AdminOrderView {
  const sh = r['shipment'] as Raw | null | undefined;
  return {
    id: r['orderNo'], createdAt: r['createdAt'], customer: r['customer'] ?? '', phone: r['phone'] ?? '', city: r['city'] ?? '',
    address: r['address'] ?? undefined, email: r['email'] ?? null, notes: r['notes'] ?? null,
    items: ((r['items'] ?? []) as Raw[]).map(i => ({
      name: i['name'], sku: i['sku'], color: i['color'], length: i['length'] === 'double' ? 'double' : 'suit', qty: i['qty'], price: i['price'],
    })),
    subtotal: r['subtotal'] ?? r['total'] ?? 0, deliveryFee: r['deliveryFee'] ?? 0, discount: r['discount'] ?? 0, total: r['total'] ?? 0,
    delivery: r['delivery'] ?? 'standard', method: r['method'] ?? 'cod',
    paymentStatus: payStatus(r['method'], r['paymentStatus']), status: STATUS[r['status']] ?? 'placed',
    tracking: r['tracking'] ?? sh?.['trackingNumber'] ?? null, courier: r['courier'] ?? sh?.['courier'] ?? null,
    rawStatus: r['status'], refundDue: !!r['refundDue'], cancelReason: r['cancelReason'] ?? null, couponCode: r['couponCode'] ?? null,
    payments: ((r['payments'] ?? []) as Raw[]).map(p => ({ id: p['id'], method: p['method'], amount: p['amount'], status: p['status'], reference: p['reference'] ?? null, notes: p['notes'] ?? null, verifiedAt: p['verifiedAt'] ?? null, proofs: ((p['proofs'] ?? []) as Raw[]).map(x => ({ id: x['id'], name: x['name'] ?? 'proof', size: x['size'] ?? 0 })) })),
  };
}

@Injectable({ providedIn: 'root' })
export class AdminOrdersApi {
  private http = inject(HttpClient);
  list = signal<AdminOrderView[]>([]);
  total = signal(0);
  lastPage = signal(1);
  loading = signal(false);
  error = signal('');
  current = signal<AdminOrderView | null>(null);
  shipments = signal<AdminOrderView[]>([]);

  async loadList(p: { search: string; status: string; page: number }) {
    this.loading.set(true); this.error.set('');
    let params = new HttpParams().set('page', String(p.page));
    if (p.search.trim()) params = params.set('search', p.search.trim());
    if (p.status) params = params.set('status', TO_BACKEND[p.status] ?? p.status);
    try {
      const r = await firstValueFrom(this.http.get<Raw>(`${API.base}/admin/orders`, { params }));
      this.list.set((r['orders'] as Raw[]).map(toView));
      this.total.set(r['total'] ?? 0); this.lastPage.set(r['lastPage'] ?? 1);
    } catch (e) { this.error.set(apiError(e)); this.list.set([]); }
    finally { this.loading.set(false); }
  }

  async loadDetail(no: string) {
    this.loading.set(true); this.error.set('');
    try { this.current.set(toView(await firstValueFrom(this.http.get<Raw>(`${API.base}/admin/orders/${encodeURIComponent(no)}`)))); }
    catch (e) { this.current.set(null); this.error.set(apiError(e)); }
    finally { this.loading.set(false); }
  }

  async loadShipments(tab: string) {
    this.loading.set(true); this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<Raw>(`${API.base}/admin/shipments`, { params: { tab } }));
      this.shipments.set((r['orders'] as Raw[]).map(toView));
    } catch (e) { this.error.set(apiError(e)); this.shipments.set([]); }
    finally { this.loading.set(false); }
  }

  /** Error message ya null (kamyabi). Detail wapas aata hai aur current update hota hai. */
  async setStatus(no: string, status: string, note?: string): Promise<string | null> {
    return this.act(this.http.post<Raw>(`${API.base}/admin/orders/${encodeURIComponent(no)}/status`, { status, note: note ?? null }));
  }
  async cancel(no: string, reason: string): Promise<string | null> {
    return this.act(this.http.post<Raw>(`${API.base}/admin/orders/${encodeURIComponent(no)}/cancel`, { reason }));
  }
  async saveShipment(no: string, courier: string, trackingNumber: string): Promise<string | null> {
    return this.act(this.http.put<Raw>(`${API.base}/admin/orders/${encodeURIComponent(no)}/shipment`, { courier, trackingNumber }));
  }

  /** Order detail dobara lo (loading flag ke baghair), taake payment ke baad screen update ho. */
  async refresh(no: string) {
    try { this.current.set(toView(await firstValueFrom(this.http.get<Raw>(`${API.base}/admin/orders/${encodeURIComponent(no)}`)))); }
    catch { /* purana detail dikhta rahe */ }
  }
  /** Error message ya null (kamyabi). */
  async verifyPayment(no: string, paymentId: number, amountReceived: number, note: string): Promise<string | null> {
    try {
      await firstValueFrom(this.http.post<Raw>(`${API.base}/admin/payments/${paymentId}/verify`, { amountReceived, note: note || null }));
      await this.refresh(no);
      return null;
    } catch (e) { return apiError(e); }
  }
  async rejectPayment(no: string, paymentId: number, note: string): Promise<string | null> {
    try {
      await firstValueFrom(this.http.post<Raw>(`${API.base}/admin/payments/${paymentId}/reject`, { note }));
      await this.refresh(no);
      return null;
    } catch (e) { return apiError(e); }
  }
  /** Proof private hai: token ke saath blob mangwa ke object URL banta hai. */
  async proofBlobUrl(paymentId: number, proofId: number): Promise<{ url: string | null; error: string | null }> {
    try {
      const blob = await firstValueFrom(this.http.get(`${API.base}/admin/payments/${paymentId}/proofs/${proofId}`, { responseType: 'blob' }));
      return { url: URL.createObjectURL(blob), error: null };
    } catch (e) { return { url: null, error: apiError(e) }; }
  }
  private async act(req: import('rxjs').Observable<Raw>): Promise<string | null> {
    try { this.current.set(toView(await firstValueFrom(req))); return null; }
    catch (e) { return apiError(e); }
  }
}