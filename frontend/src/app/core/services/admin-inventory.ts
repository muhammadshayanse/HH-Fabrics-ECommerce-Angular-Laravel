import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';
import { AdminAuthService } from './admin-auth';

export type MoveReason = 'opening' | 'purchase' | 'return' | 'adjustment' | 'damage' | 'sale' | 'transfer_in' | 'transfer_out';
export interface Warehouse { id: number; name: string; code?: string; city: string; active: boolean; stock: number; }
export interface Movement {
  id: number; at: string; variantId: number; sku: string; product: string; color: string;
  warehouseId: number; delta: number; reason: MoveReason; note: string; by: string;
}
export interface StockRow {
  productId: number; product: string; variantId: number; sku: string; color: string; hex: string;
  active: boolean; stock: number; byWarehouse: Record<string, number>; status: 'out' | 'low' | 'ok';
}

export const REASON_LABEL: Record<MoveReason, string> = {
  opening: 'Opening stock', purchase: 'Purchase received', return: 'Customer return', adjustment: 'Manual adjustment',
  damage: 'Damaged / lost', sale: 'Sale', transfer_in: 'Transfer in', transfer_out: 'Transfer out',
};

// Inventory aur warehouses: asli backend API (admin token interceptor se lagta hai).
@Injectable({ providedIn: 'root' })
export class AdminInventory {
  private http = inject(HttpClient);
  private auth = inject(AdminAuthService);
  private seq = { rows: 0, wh: 0, mv: 0 };

  loading = signal(false);
  error = signal('');
  low = signal(5);
  rows = signal<StockRow[]>([]);
  warehouses = signal<Warehouse[]>([]);
  movements = signal<Movement[]>([]);

  get canAdjust() { return this.auth.can('inventory.adjust'); }

  whStock(variantId: number, warehouseId: number): number {
    return this.rows().find(r => r.variantId === variantId)?.byWarehouse?.[String(warehouseId)] ?? 0;
  }
  whTotal(warehouseId: number): number {
    return this.warehouses().find(w => w.id === warehouseId)?.stock ?? 0;
  }
  row(variantId: number) { return this.rows().find(r => r.variantId === variantId) ?? null; }

  async loadRows() {
    const n = ++this.seq.rows;
    try {
      const r = await firstValueFrom(this.http.get<{ lowThreshold: number; rows: StockRow[] }>(`${API.base}/admin/inventory`));
      if (n !== this.seq.rows) return;
      this.low.set(r.lowThreshold || 5);
      this.rows.set(r.rows.map(x => ({ ...x, byWarehouse: (x.byWarehouse ?? {}) as Record<string, number> })));
    } catch (e) { if (n === this.seq.rows) this.error.set(apiError(e)); }
  }
  async loadWarehouses() {
    const n = ++this.seq.wh;
    try {
      const r = await firstValueFrom(this.http.get<{ warehouses: Warehouse[] }>(`${API.base}/admin/warehouses`));
      if (n === this.seq.wh) this.warehouses.set(r.warehouses);
    } catch (e) { if (n === this.seq.wh) this.error.set(apiError(e)); }
  }
  async loadMovements() {
    const n = ++this.seq.mv;
    try {
      const r = await firstValueFrom(this.http.get<{ movements: Movement[] }>(`${API.base}/admin/inventory/movements`));
      if (n === this.seq.mv) this.movements.set(r.movements);
    } catch (e) { if (n === this.seq.mv) this.error.set(apiError(e)); }
  }
  async load() {
    this.loading.set(true); this.error.set('');
    await Promise.all([this.loadRows(), this.loadWarehouses(), this.loadMovements()]);
    this.loading.set(false);
  }

  async adjust(variantId: number, warehouseId: number, delta: number, reason: MoveReason, note: string): Promise<string | null> {
    if (!variantId) return 'Choose a fabric and color.';
    if (!warehouseId) return 'Choose a warehouse.';
    if (!delta) return 'Enter a quantity above zero.';
    if ((reason === 'adjustment' || reason === 'damage') && !note.trim()) return 'A note is required for adjustments and damage.';
    try {
      await firstValueFrom(this.http.post(`${API.base}/admin/inventory/adjust`, { variantId, warehouseId, delta, reason, note: note.trim() || null }));
      await this.load();
      return null;
    } catch (e) { return apiError(e); }
  }

  async transfer(variantId: number, from: number, to: number, qty: number, note: string): Promise<string | null> {
    if (!variantId) return 'Choose a fabric and color.';
    if (!from || !to || from === to) return 'Choose two different warehouses.';
    if (qty <= 0) return 'Enter a quantity above zero.';
    try {
      await firstValueFrom(this.http.post(`${API.base}/admin/inventory/transfer`,
        { variantId, fromWarehouseId: from, toWarehouseId: to, quantity: qty, note: note.trim() || null }));
      await this.load();
      return null;
    } catch (e) { return apiError(e); }
  }

  async addWarehouse(name: string, city: string): Promise<string | null> {
    try {
      await firstValueFrom(this.http.post(`${API.base}/admin/warehouses`, { name: name.trim(), city: city.trim() || null }));
      await this.loadWarehouses();
      return null;
    } catch (e) { return apiError(e); }
  }

  async toggleWarehouse(id: number): Promise<string | null> {
    const w = this.warehouses().find(x => x.id === id);
    if (!w) return 'Warehouse not found.';
    try {
      await firstValueFrom(this.http.post(`${API.base}/admin/warehouses/${id}/active`, { active: !w.active }));
      await this.loadWarehouses();
      return null;
    } catch (e) { return apiError(e); }
  }
}