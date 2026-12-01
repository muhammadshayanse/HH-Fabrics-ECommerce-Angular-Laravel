import { RenderMode, ServerRoute } from "@angular/ssr";

export const serverRoutes: ServerRoute[] = [
  { path: "admin/**",     renderMode: RenderMode.Client },
  { path: "account/**",   renderMode: RenderMode.Client },
  { path: "cart",         renderMode: RenderMode.Client },
  { path: "checkout",     renderMode: RenderMode.Client },
  { path: "track-order",  renderMode: RenderMode.Client },
  { path: "sign-in",      renderMode: RenderMode.Client },
  { path: "**",           renderMode: RenderMode.Server }
];
