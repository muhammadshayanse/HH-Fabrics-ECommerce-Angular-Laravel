import { Injectable, PLATFORM_ID, computed, inject, signal } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { CartLine } from "../models/catalog";
@Injectable({ providedIn: "root" })
export class CartService {
 private browser = isPlatformBrowser(inject(PLATFORM_ID));
 lines = signal<CartLine[]>(this.load());
 count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
 subtotal = computed(() => this.lines().reduce((s, l) => s + l.price * l.qty, 0));
 delivery = computed(() => (this.subtotal() === 0 || this.subtotal() >= 6000) ? 0 : 250);
 total = computed(() => this.subtotal() + this.delivery());
 add(line: CartLine) {
 const cur = this.lines();
 const i = cur.findIndex(x => x.variantId === line.variantId && x.length === line.length);
 this.lines.set(i >= 0 ? cur.map((x, k) => k === i ? { ...x, qty: x.qty + line.qty } : x) : [...cur, line]);
 this.save();
 }
 remove(variantId: number) { this.lines.set(this.lines().filter(l => l.variantId !== variantId)); this.save(); }
 setQty(variantId: number, qty: number) {
 this.lines.set(this.lines().map(l => l.variantId === variantId ? { ...l, qty: Math.max(1, qty) } : l));
 this.save();
 }
 clear() { this.lines.set([]); this.save(); }
 private load(): CartLine[] {
 if (!this.browser) return [];
 try { return JSON.parse(localStorage.getItem("hh_cart") ?? "[]"); } catch { return []; }
 }
 private save() { if (this.browser) localStorage.setItem("hh_cart", JSON.stringify(this.lines())); }
}
