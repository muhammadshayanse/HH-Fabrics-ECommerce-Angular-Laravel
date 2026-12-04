import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

const POLICIES: Record<string, { title: string; items: string[] }> = {
  shipping: { title: 'Shipping policy', items: [
    'Standard delivery costs Rs. 250 and express delivery costs Rs. 450.',
    'Delivery is free on orders above Rs. 6,000.',
    'You will get a confirmation on WhatsApp once your order is dispatched.'] },
  returns: { title: 'Exchange policy', items: [
    'Exchange is possible within 7 days of delivery.',
    'The fabric must be uncut and in its original condition.',
    'Start a request from My Orders or message us on WhatsApp.'] },
  privacy: { title: 'Privacy policy', items: [
    'We use your details only to process and deliver your orders.',
    'We do not sell your personal information.',
    'Full policy text will be added before launch.'] },
  terms: { title: 'Terms of service', items: [
    'Prices are shown in Pakistani rupees and may change.',
    'Orders are confirmed once we contact you or payment is verified.',
    'Full terms will be added before launch.'] },
};

@Component({
  selector: 'app-policy',
  imports: [RouterLink],
  template: `
<div class="max-w-[800px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  @if (page(); as pg) {
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">{{ pg.title }}</h1>
    <ul class="list-disc pl-6 flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
      @for (i of pg.items; track i) { <li>{{ i }}</li> }
    </ul>
  } @else {
    <h1 class="font-headline text-headline-lg-mobile">Page not found</h1>
  }
  <a routerLink="/faq" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Read the FAQ</a>
</div>`,
})
export class Policy {
  private slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map(m => m.get('slug') ?? '')), { initialValue: '' });
  page = computed(() => POLICIES[this.slug()] ?? null);
}
