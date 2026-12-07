import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';

export interface Banner {
  id: number; title: string; subtitle: string; cta: string; link: string;
  slot: 'hero' | 'strip'; active: boolean; image: string | null; imageAlt: string;
}
export interface BannerInput { title: string; subtitle: string; cta: string; link: string; slot: 'hero' | 'strip'; imageAlt: string; }
export interface CmsPage {
  slug: string; title: string; body: string; published: boolean;
  metaTitle?: string | null; metaDescription?: string | null; updatedAt: string | null;
}

// Banners aur CMS pages: asli backend API (admin token interceptor se lagta hai).
@Injectable({ providedIn: 'root' })
export class AdminContentApi {
  private http = inject(HttpClient);
  private seq = { ban: 0, pg: 0 };

  loading = signal(false);
  error = signal('');
  banners = signal<Banner[]>([]);
  pages = signal<CmsPage[]>([]);

  async loadBanners() {
    const n = ++this.seq.ban;
    this.loading.set(true); this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<{ banners: Banner[] }>(`${API.base}/admin/banners`));
      if (n === this.seq.ban) this.banners.set(r.banners);
    } catch (e) { if (n === this.seq.ban) this.error.set(apiError(e)); }
    finally { if (n === this.seq.ban) this.loading.set(false); }
  }

  async saveBanner(b: BannerInput, id: number | null, file: Blob | null, removeImage: boolean): Promise<string | null> {
    if (!b.title.trim()) return 'Banner title is required.';
    const fd = new FormData();
    fd.append('title', b.title.trim());
    fd.append('subtitle', b.subtitle.trim());
    fd.append('cta', b.cta.trim());
    fd.append('link', b.link.trim());
    fd.append('slot', b.slot);
    fd.append('imageAlt', b.imageAlt.trim());
    if (file) fd.append('image', file, 'banner.webp');
    else fd.append('removeImage', removeImage ? '1' : '0');
    try {
      const url = id ? `${API.base}/admin/banners/${id}` : `${API.base}/admin/banners`;
      await firstValueFrom(this.http.post(url, fd));
      await this.loadBanners();
      return null;
    } catch (e) { return apiError(e); }
  }

  async toggleBanner(id: number): Promise<string | null> {
    const b = this.banners().find(x => x.id === id);
    if (!b) return 'Banner not found.';
    try {
      const r = await firstValueFrom(this.http.post<Banner>(`${API.base}/admin/banners/${id}/active`, { active: !b.active }));
      this.banners.update(l => l.map(x => (x.id === id ? r : x)));
      return null;
    } catch (e) { return apiError(e); }
  }

  async moveBanner(id: number, dir: -1 | 1): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.post<{ banners: Banner[] }>(`${API.base}/admin/banners/${id}/move`, { dir }));
      this.banners.set(r.banners);
      return null;
    } catch (e) { return apiError(e); }
  }

  async removeBanner(id: number): Promise<string | null> {
    try {
      await firstValueFrom(this.http.delete(`${API.base}/admin/banners/${id}`));
      this.banners.update(l => l.filter(x => x.id !== id));
      return null;
    } catch (e) { return apiError(e); }
  }

  async loadPages() {
    const n = ++this.seq.pg;
    this.error.set('');
    try {
      const r = await firstValueFrom(this.http.get<{ pages: CmsPage[] }>(`${API.base}/admin/pages`));
      if (n === this.seq.pg) this.pages.set(r.pages);
    } catch (e) { if (n === this.seq.pg) this.error.set(apiError(e)); }
  }

  async savePage(slug: string, patch: { title: string; body: string; published: boolean }): Promise<string | null> {
    try {
      const r = await firstValueFrom(this.http.put<CmsPage>(`${API.base}/admin/pages/${slug}`, patch));
      this.pages.update(l => l.map(p => (p.slug === slug ? r : p)));
      return null;
    } catch (e) { return apiError(e); }
  }
}