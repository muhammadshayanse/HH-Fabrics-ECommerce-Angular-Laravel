import { Injectable, computed, signal } from '@angular/core';
import { ADMIN_CUSTOMERS, ADMIN_ORDERS, AdminCustomer, AdminOrder, AdminOrderStatus, AdminPaymentStatus } from '../mock/admin-mock';

@Injectable({ providedIn: 'root' })
export class AdminData {
  orders = signal<AdminOrder[]>(ADMIN_ORDERS);
  customers = signal<AdminCustomer[]>(ADMIN_CUSTOMERS);

  pendingPayments = computed(() => this.orders().filter(o => o.paymentStatus === 'awaiting').length);
  openOrders = computed(() => this.orders().filter(o => ['placed', 'confirmed', 'packed'].includes(o.status)).length);

  order(id: string) { return this.orders().find(o => o.id === id) ?? null; }
  setStatus(id: string, status: AdminOrderStatus) { this.patchOrder(id, { status }); }
  setPayment(id: string, paymentStatus: AdminPaymentStatus) { this.patchOrder(id, { paymentStatus }); }
  setTracking(id: string, courier: string, tracking: string) { this.patchOrder(id, { courier, tracking }); }
  toggleBlock(id: number) { this.customers.update(l => l.map(c => (c.id === id ? { ...c, blocked: !c.blocked } : c))); }

  private patchOrder(id: string, p: Partial<AdminOrder>) {
    this.orders.update(l => l.map(o => (o.id === id ? { ...o, ...p } : o)));
  }
}