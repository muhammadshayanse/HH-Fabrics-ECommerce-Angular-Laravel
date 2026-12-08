import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppNotification, NotificationService, notifIcon, timeAgo } from '../../core/services/notifications';

@Component({
  selector: 'app-notifications',
  imports: [RouterLink, DatePipe],
  template: `
<div class="max-w-[720px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div class="flex items-end justify-between gap-gutter-md">
    <div>
      <span class="font-label text-label-sm uppercase text-light-secondary block">Updates</span>
      <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Notifications</h1>
    </div>
    @if (svc.unread() > 0) {
      <button type="button" (click)="svc.markRead()" class="min-h-[44px] px-gutter-md font-label text-label-md text-light-secondary underline underline-offset-4">Mark all as read</button>
    }
  </div>

  @if (svc.items().length === 0) {
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
      <span class="material-symbols-outlined text-[40px] text-light-outline">notifications</span>
      <p class="font-body text-body-md text-light-on-surface-variant">
        @if (svc.hasSource()) { You have no notifications yet. }
        @else { Order updates and replies to your messages will appear here after you place an order or send us a message. }
      </p>
      <a routerLink="/shop" class="min-h-[48px] inline-flex items-center px-gutter-xl rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Shop fabrics</a>
    </div>
  } @else {
    <ul class="flex flex-col gap-gutter-md">
      @for (n of svc.items(); track n.id) {
        <li class="bg-light-surface-container-lowest border rounded p-gutter-lg flex gap-gutter-md"
            [class]="n.read ? 'border-light-outline-variant' : 'border-taupe-gold'">
          <span class="material-symbols-outlined text-[24px] text-light-secondary shrink-0">{{ icon(n.type) }}</span>
          <div class="flex-1 min-w-0 flex flex-col gap-gutter-sm">
            <div class="flex flex-wrap items-start justify-between gap-x-gutter-md">
              <h2 class="font-label text-label-lg" [class.font-semibold]="!n.read">{{ n.title }}</h2>
              <span class="font-body text-label-sm text-light-outline" [title]="(n.createdAt | date:'d MMM y, h:mm a') ?? ''">{{ ago(n.createdAt) }}</span>
            </div>
            @if (n.meta?.yourMessage) {
              <p class="font-body text-body-sm text-light-on-surface-variant border-l-2 border-light-outline-variant pl-gutter-md">Your message: {{ n.meta?.yourMessage }}</p>
            }
            <p class="font-body text-body-md whitespace-pre-line break-words">{{ n.body }}</p>
            <div class="flex flex-wrap items-center gap-gutter-md">
              @if (n.link && n.link !== '/notifications') {
                <a [routerLink]="n.link" (click)="seen(n)" class="font-label text-label-md text-light-secondary underline underline-offset-4">Open</a>
              }
              @if (!n.read) {
                <button type="button" (click)="seen(n)" class="font-label text-label-md text-light-on-surface-variant underline underline-offset-4">Mark as read</button>
              }
            </div>
          </div>
        </li>
      }
    </ul>
  }
</div>`,
})
export class Notifications {
  svc = inject(NotificationService);
  icon = notifIcon;
  ago = timeAgo;
  constructor() { void this.svc.refresh(); }
  seen(n: AppNotification) { if (!n.read) void this.svc.markRead([n.id]); }
}