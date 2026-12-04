import { Injectable, computed, inject, signal } from '@angular/core';
import { AdminCatalog } from './admin-catalog';

export type MoveReason = 'opening' | 'purchase' | 'return' | 'adjustment' | 'damage' | 'sale' | 'transfer_in' | 'transfer_out';
export interface Warehouse { id: number; name: string; city: string; active: boolean; }
export interface Movement {
  id: number; at: string; variantId: number; sku: string; product: string; color: string;
  warehouseId: number; delta: number; reason: MoveReason; note: string; by: string;
}
export interface StockRow { productId: number; product: string; variantId: number; sku: string; color: string; hex: string; stock: number; }

export const REASON_LABEL: Record<MoveReason, string> = {
  opening: 'Opening stock', purchase: 'Purchase received', return: 'Customer return', adjustment: 'Manual adjustment',
  damage: 'Damaged / lost', sale: 'Sale', transfer_in: 'Transfer in', transfer_out: 'Transfer out',
};

@Injectable({ providedIn: 'root' })
export class AdminInventory {
  private cat = inject(AdminCatalog);
  private nid = 0;

  warehouses = signal<Warehouse[]>([
    { id: 1, name: 'Main Shop', city: 'Karachi', active: true },
    { id: 2, name: 'Godown', city: 'Karachi', active: true },
  ]);

  movements = signal<Movement[]>(this.seed());

  rows = computed<StockRow[]>(() =>
    this.cat.products().flatMap(p => p.variants.map(v => ({ productId: p.id, product: p.name, variantId: v.id, sku: v.sku, color: v.color, hex: v.hex, stock: v.stock }))));

  private seed(): Movement[] {
    const at = '2026-11-20T10:00:00.000Z';
    return this.cat.products().flatMap(p => p.variants.map(v => ({
      id: ++this.nid, at, variantId: v.id, sku: v.sku, product: p.name, color: v.color,
      warehouseId: 1, delta: v.stock, reason: 'opening' as MoveReason, note: 'Opening stock', by: 'System',
    }))).filter(m => m.delta > 0);
  }

  whStock(variantId: number, warehouseId: number) {
    return this.movements().filter(m => m.variantId === variantId && m.warehouseId === warehouseId).reduce((s, m) => s + m.delta, 0);
  }
  whTotal(warehouseId: number) {
    return this.movements().filter(m => m.warehouseId === warehouseId).reduce((s, m) => s + m.delta, 0);
  }
  row(variantId: number) { return this.rows().find(r => r.variantId === variantId) ?? null; }

  private apply(variantId: number, warehouseId: number, delta: number, reason: MoveReason, note: string, totalChange: boolean) {
    const r = this.row(variantId)!;
    this.movements.update(l => [{ id: ++this.nid, at: new Date().toISOString(), variantId, sku: r.sku, product: r.product, color: r.color,
      warehouseId, delta, reason, note: note.trim(), by: 'Admin' }, ...l]);
    if (totalChange) {
      this.cat.products.update(ps => ps.map(p => ({ ...p, variants: p.variants.map(v => (v.id === variantId ? { ...v, stock: v.stock + delta } : v)) })));
    }
  }

  adjust(variantId: number, warehouseId: number, delta: number, reason: MoveReason, note: string): string | null {
    if (!this.row(variantId)) return 'Choose a fabric and color.';
    if (!warehouseId) return 'Choose a warehouse.';
    if (!delta) return 'Enter a quantity above zero.';
    if ((reason === 'adjustment' || reason === 'damage') && !note.trim()) return 'A note is required for adjustments and damage.';
    if (this.whStock(variantId, warehouseId) + delta < 0) return 'Not enough stock in that warehouse.';
    this.apply(variantId, warehouseId, delta, reason, note, true);
    return null;
  }

  transfer(variantId: number, from: number, to: number, qty: number, note: string): string | null {
    if (!this.row(variantId)) return 'Choose a fabric and color.';
    if (!from || !to || from === to) return 'Choose two different warehouses.';
    if (qty <= 0) return 'Enter a quantity above zero.';
    if (this.whStock(variantId, from) < qty) return 'Not enough stock in the source warehouse.';
    this.apply(variantId, from, -qty, 'transfer_out', note || 'Transfer', false);
    this.apply(variantId, to, qty, 'transfer_in', note || 'Transfer', false);
    return null;
  }

  addWarehouse(name: string, city: string) {
    this.warehouses.update(l => [...l, { id: Math.max(0, ...l.map(w => w.id)) + 1, name: name.trim(), city: city.trim(), active: true }]);
  }
  toggleWarehouse(id: number): string | null {
    const w = this.warehouses().find(x => x.id === id);
    if (w?.active && this.whTotal(id) > 0) return 'Move its stock to another warehouse before deactivating.';
    this.warehouses.update(l => l.map(x => (x.id === id ? { ...x, active: !x.active } : x)));
    return null;
  }
}