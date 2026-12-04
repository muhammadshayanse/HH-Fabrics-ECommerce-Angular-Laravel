import { Component, inject } from '@angular/core';
import { SITE } from '../../../core/config/site';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-contact',
  template: `
<div class="max-w-[640px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Get in touch</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Contact us</h1></div>
  <p class="font-body text-body-md text-light-on-surface-variant">Questions about a fabric or an order? Send us a message and we will reply as soon as we can.</p>
  <a [href]="wa" target="_blank" rel="noopener" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">Or message us on WhatsApp</a>
  <form (submit)="submit($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
    <input name="name" type="text" required placeholder="Your name *" aria-label="Your name" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="phone" type="tel" required placeholder="Phone number *" aria-label="Phone number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="email" type="email" placeholder="Email" aria-label="Email" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <textarea name="message" rows="4" required placeholder="Message *" aria-label="Message" class="px-4 py-3 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></textarea>
    <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Send</button>
  </form>
</div>`,
})
export class Contact {
  private toast = inject(ToastService);
  wa = 'https://wa.me/' + SITE.whatsappNumber;
  submit(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    this.toast.success('Message noted. Messages will be delivered once our store is live.');
    f.reset();
  }
}
