import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { CartLine } from '../models/catalog';
import { DeliveryKey } from '../models/order';

export interface QuoteLine {
  variantId: number; length: 'suit' | 'double'; qty: number;
  unitPrice: number; lineTotal: number; available: boolean; inStock: boolean;
}

export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  coupon: { code: string | null; valid: boolean; discount: number; message: string | null };
  canCheckout: boolean;
}

/** Totals hamesha server se: price, delivery fee, coupon aur stock. Frontend sirf dikhata hai. */
@Injectable({ providedIn: 'root' })
export class QuoteService {
  private http = inject(HttpClient);

  get(lines: CartLine[], delivery: DeliveryKey, couponCode?: string): Promise<Quote> {
    const body = {
      delivery,
      couponCode: couponCode?.trim() || null,
      lines: lines.map(l => ({ variantId: l.variantId, length: l.length, qty: l.qty })),
    };
    return firstValueFrom(this.http.post<Quote>(`${API.base}/checkout/quote`, body));
  }
}