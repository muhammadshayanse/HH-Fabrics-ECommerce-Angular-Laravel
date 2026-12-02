import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'admin/**',          renderMode: RenderMode.Client },
  { path: 'account/**',        renderMode: RenderMode.Client },
  { path: 'cart',              renderMode: RenderMode.Client },
  { path: 'checkout',          renderMode: RenderMode.Client },
  { path: 'order-success/:no', renderMode: RenderMode.Client },
  { path: 'order-failed',      renderMode: RenderMode.Client },
  { path: '**',                renderMode: RenderMode.Server }
];
