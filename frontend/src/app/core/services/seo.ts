import { DOCUMENT } from '@angular/core';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

// Domain asli hone par yahan theek karein (canonical aur og:url isi se bante hain).
export const SITE_URL = 'https://hhfabrics.pk';
export const SITE_NAME = 'HH Fabrics';
export const DEFAULT_DESCRIPTION = "Unstitched men's suit fabric in clear 4.5 m lengths. Cash on delivery, IBFT, Easypaisa and JazzCash. 7-day exchange for uncut fabric.";

// Yeh raaste search engines mein nahi aane chahiye.
const NOINDEX = ['/admin', '/account', '/cart', '/checkout', '/order-success', '/order-failed', '/track-order', '/sign-in', '/register', '/forgot-password', '/search', '/maintenance', '/error'];

export interface SeoInput {
  title?: string | null;
  description?: string | null;
  path?: string;
  noindex?: boolean;
  image?: string | null;
  type?: string;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private titleSvc = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);

  set(o: SeoInput) {
    const full = o.title ? `${o.title} | ${SITE_NAME}` : `${SITE_NAME}: unstitched men's fabric in Pakistan`;
    const desc = o.description || DEFAULT_DESCRIPTION;
    const url = SITE_URL + (o.path && o.path !== '/' ? o.path : '');
    this.titleSvc.setTitle(full);
    this.meta.updateTag({ name: 'description', content: desc });
    this.meta.updateTag({ name: 'robots', content: o.noindex ? 'noindex, nofollow' : 'index, follow' });
    this.meta.updateTag({ property: 'og:title', content: full });
    this.meta.updateTag({ property: 'og:description', content: desc });
    this.meta.updateTag({ property: 'og:type', content: o.type ?? 'website' });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    if (o.image) { this.meta.updateTag({ property: 'og:image', content: o.image }); } else { this.meta.removeTag("property='og:image'"); }
    this.meta.updateTag({ name: 'twitter:card', content: o.image ? 'summary_large_image' : 'summary' });
    this.canonical(url);
  }

  /** Structured data (JSON-LD). null dene se hat jata hai. */
  jsonLd(data: object | null) {
    const head = this.doc.head;
    let s = head.querySelector('script#hh-jsonld') as HTMLScriptElement | null;
    if (!data) { s?.remove(); return; }
    if (!s) {
      s = this.doc.createElement('script');
      s.id = 'hh-jsonld';
      s.type = 'application/ld+json';
      head.appendChild(s);
    }
    s.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }

  private canonical(url: string) {
    let l = this.doc.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!l) {
      l = this.doc.createElement('link');
      l.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(l);
    }
    l.setAttribute('href', url);
  }
}

/** Har route ka `title` yahan se "Page | HH Fabrics" ban kar lagta hai. */
@Injectable({ providedIn: 'root' })
export class HhTitleStrategy extends TitleStrategy {
  private seo = inject(SeoService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const path = snapshot.url.split('?')[0].split('#')[0] || '/';
    const noindex = NOINDEX.some(p => path === p || path.startsWith(p + '/'));
    this.seo.set({ title: this.buildTitle(snapshot), path, noindex });
  }
}