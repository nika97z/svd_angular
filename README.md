# SVD Pixel website

The marketing site for [svdpixel.com](https://svdpixel.com): Angular 21 with server-side rendering and prerendered pages. An Express server (`src/server.ts`) serves the site and handles the contact form, which sends email through Gmail.

## Requirements

- Node.js 22 or 24 (LTS releases). Odd-numbered releases such as Node 25 are not meant for production.

## Local development

```bash
npm install
npm start        # dev server on http://localhost:4200
npm test         # unit tests (Vitest)
npm run build    # production build in dist/svd_angular/
```

To try the production build locally: `npm run build`, then `npm run serve:ssr:svd_angular` and open http://localhost:4000.

## Configuration

Copy `.env.example` to `.env` (never commit `.env`) and fill in:

| Variable             | Purpose                                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GMAIL_USER`         | Gmail address that sends the contact form emails.                                                                                                                                                       |
| `GMAIL_APP_PASSWORD` | An app password for that account (Google Account → Security → App passwords). Without it the form replies "temporarily unavailable".                                                                    |
| `CONTACT_TO_EMAIL`   | Where contact messages are delivered. Defaults to `GMAIL_USER`.                                                                                                                                         |
| `PORT`               | Port the server listens on. Default `4000`.                                                                                                                                                             |
| `TRUST_PROXY`        | Number of reverse proxies in front of the server. Default `1`, which is right for almost every host. Use `0` only if visitors connect straight to Node. Rate limiting depends on this being correct. |
| `NG_ALLOWED_HOSTS`   | Extra host names allowed to render pages, comma-separated. `svdpixel.com`, `www.svdpixel.com` and `localhost` are already allowed in `angular.json`; add others, such as a hosting preview URL, here.    |

Site-wide content (contact email, social links, chatbot URL and the menu) lives in `src/app/site.config.ts`.

The chat widget is switched off for now (`CHATBOT_URL` is empty). To turn it back on, get the chatbot running at https://chatbot.svdpixel.com, then set `CHATBOT_URL` to that address.

## Deploying

The site needs a host that can run Node.js, because the contact form runs on the server. Options include a VPS, Railway, Render, or cPanel's "Setup Node.js App".

1. `npm ci` then `npm run build`.
2. Start the server with `NODE_ENV=production node dist/svd_angular/server/server.mjs`, with the variables above set.
3. Point `svdpixel.com` and `www.svdpixel.com` at the host, with HTTPS enabled.

Before going live:

- [ ] Send yourself a test message through the contact form.
- [ ] If the site is served under any other host name, add it to `NG_ALLOWED_HOSTS`, otherwise those requests get a 400 error.
- [ ] Review the privacy policy text in `src/app/privacy/privacy.html`.

## Adding a page

1. Add the route, with a `title` and `data.description`, in `src/app/app.routes.ts`.
2. Add its path to `PRERENDERED_PATHS` in `src/app/app.routes.server.ts`.
3. Add its URL to `public/sitemap.xml`.
