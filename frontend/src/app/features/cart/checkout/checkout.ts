import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { COMMERCE, deliveryFee } from '../../../core/config/commerce';
import { DeliveryKey, PaymentKey } from '../../../core/models/order';
import { CartService } from '../../../core/services/cart';
import { OrderService } from '../../../core/services/order';
import { ToastService } from '../../../core/services/toast';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { RsCurrency } from '../../../shared/pipes/rs-currency';

function phoneOk(c: AbstractControl): ValidationErrors | null {
  const v = String(c.value ?? '').replace(/[\s-]/g, '');
  return !v || /^(\+92|0092|92|0)3\d{9}$/.test(v) ? null : { phone: true };
}

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, RsCurrency, EmptyState],
  templateUrl: './checkout.html',
})
export class Checkout {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private orders = inject(OrderService);
  private toast = inject(ToastService);
  cart = inject(CartService);

  cities = COMMERCE.cities;
  payments = COMMERCE.payments;
  submitting = signal(false);

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, phoneOk]],
    email: ['', [Validators.email]],
    city: ['', [Validators.required]],
    address: ['', [Validators.required, Validators.minLength(10)]],
    postalCode: [''],
    notes: [''],
    payment: ['cod' as PaymentKey],
    delivery: ['standard' as DeliveryKey],
  });

  deliverySel = toSignal(this.form.controls.delivery.valueChanges, { initialValue: this.form.controls.delivery.value });
  paySel = toSignal(this.form.controls.payment.valueChanges, { initialValue: this.form.controls.payment.value });

  deliveryOptions = computed(() =>
    (['standard', 'express'] as DeliveryKey[]).map(key => ({
      key,
      label: key === 'standard' ? 'Standard delivery' : 'Express delivery',
      eta: COMMERCE.eta[key],
      fee: deliveryFee(this.cart.subtotal(), key),
    })));
  fee = computed(() => deliveryFee(this.cart.subtotal(), this.deliverySel()));
  total = computed(() => this.cart.subtotal() + this.fee());

  private base = 'w-full min-h-[48px] px-gutter-lg rounded-sm border bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary';
  cls(n: string) { return this.base + (this.bad(n) ? ' border-error' : ' border-light-outline'); }
  bad(n: string) { const c = this.form.get(n); return !!c && c.invalid && c.touched; }
  msg(n: string) {
    const c = this.form.get(n);
    switch (n) {
      case 'fullName': return 'Please enter your full name.';
      case 'phone': return c?.hasError('required') ? 'Phone number is required.' : 'Enter a valid mobile number, e.g. 0300 1234567.';
      case 'email': return 'Enter a valid email address.';
      case 'city': return 'Please select your city.';
      case 'address': return 'Please enter your complete address (house, street, area).';
      default: return '';
    }
  }

  submit() {
    if (this.cart.lines().length === 0 || this.submitting()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Please check the highlighted fields.');
      if (typeof document !== 'undefined') {
        (document.querySelector('[formControlName].ng-invalid') as HTMLElement | null)?.focus();
      }
      return;
    }
    const v = this.form.getRawValue();
    this.submitting.set(true);
    this.orders.place({
      fullName: v.fullName.trim(), phone: v.phone.replace(/[\s-]/g, ''),
      email: v.email.trim() || undefined, city: v.city, address: v.address.trim(),
      postalCode: v.postalCode.trim() || undefined, notes: v.notes.trim() || undefined,
      payment: v.payment, delivery: v.delivery, lines: this.cart.lines(),
    }).subscribe({
      next: o => { this.cart.clear(); this.router.navigate(['/order-success', o.orderNo]); },
      error: () => { this.submitting.set(false); this.router.navigate(['/order-failed']); },
    });
  }
}
