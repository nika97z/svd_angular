import { RenderMode, ServerRoute } from '@angular/ssr';

/** Pages turned into static HTML at build time. */
const PRERENDERED_PATHS = [
  '',
  'web-development',
  'chatbot',
  'ai-automation',
  'ui-ux-design',
  'contact',
  'privacy',
];

export const serverRoutes: ServerRoute[] = [
  ...PRERENDERED_PATHS.map((path): ServerRoute => ({ path, renderMode: RenderMode.Prerender })),
  // Any other address renders the "page not found" page with a real 404 status.
  {
    path: '**',
    renderMode: RenderMode.Server,
    status: 404,
    headers: { 'Cache-Control': 'no-store' },
  },
];
