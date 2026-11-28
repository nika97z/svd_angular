import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import compression from 'compression';
import express, { type ErrorRequestHandler, type Response } from 'express';
import helmet from 'helmet';
import { join, relative, sep } from 'node:path';
import nodemailer from 'nodemailer';
import 'dotenv/config';
import { CHATBOT_URL } from './app/site.config';
import { RateLimiter, validateContact } from './server/contact';

const browserDistFolder = join(import.meta.dirname, '../browser');

/** True when started with `node server.mjs` (or PM2), false inside the Angular CLI dev server. */
const runningStandalone = isMainModule(import.meta.url) || !!process.env['pm_id'];

const app = express();
const angularApp = new AngularNodeAppEngine();

// Behind a reverse proxy (Railway, Render, cPanel, nginx...) the visitor's IP is in
// X-Forwarded-For. TRUST_PROXY is the number of proxies in front of this server (default 1).
app.set('trust proxy', Number(process.env['TRUST_PROXY'] ?? 1));

const chatbotOrigin = CHATBOT_URL ? new URL(CHATBOT_URL).origin : null;
app.use(
  helmet({
    // The CLI dev server injects its own scripts, so the strict policy only applies to the real server.
    contentSecurityPolicy: runningStandalone && {
      useDefaults: false,
      directives: {
        'default-src': ["'self'"],
        // Angular's server-rendered pages include a small inline bootstrap script (event replay).
        'script-src': ["'self'", "'unsafe-inline'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'img-src': ["'self'", 'data:'],
        'media-src': ["'self'"],
        'font-src': ["'self'"],
        'connect-src': ["'self'"],
        'frame-src': chatbotOrigin ? [chatbotOrigin] : ["'none'"],
        'frame-ancestors': ["'none'"],
        'form-action': ["'self'"],
        'base-uri': ["'self'"],
        'object-src': ["'none'"],
      },
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xFrameOptions: { action: 'deny' },
  }),
);
app.use(compression());

/* ------------------------------------------------------------------ contact form */

const gmailUser = process.env['GMAIL_USER'];
const gmailPassword = process.env['GMAIL_APP_PASSWORD'];
const mailTransporter =
  gmailUser && gmailPassword
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: { user: gmailUser, pass: gmailPassword },
      })
    : null;
if (!mailTransporter && runningStandalone) {
  console.warn(
    '[contact] GMAIL_USER / GMAIL_APP_PASSWORD are not set: the contact form will reply 503.',
  );
}

const perVisitorLimit = new RateLimiter(5, 15 * 60_000); // 5 attempts per visitor per 15 minutes
const totalEmailLimit = new RateLimiter(50, 60 * 60_000); // 50 emails per hour, protects the Gmail account
setInterval(() => {
  perVisitorLimit.prune();
  totalEmailLimit.prune();
}, 15 * 60_000).unref();

const TOO_MANY = 'Too many messages. Please try again later or email us directly.';

app.post(
  '/api/contact',
  express.json({ limit: '10kb' }),
  express.urlencoded({ extended: false, limit: '10kb' }),
  async (req, res) => {
    // Without JavaScript the browser posts a normal form: answer with a redirect, not JSON.
    const isFormPost = !!req.is('application/x-www-form-urlencoded');
    const reply = (status: number, error?: string) => {
      if (isFormPost) {
        res.redirect(303, `/contact?status=${error ? 'error' : 'sent'}`);
      } else {
        res.status(status).json(error ? { error } : { ok: true });
      }
    };

    const visitor = req.ip ?? 'unknown';
    if (perVisitorLimit.isLimited(visitor)) return reply(429, TOO_MANY);
    perVisitorLimit.record(visitor);

    const result = validateContact(req.body);
    if (!result.ok) return reply(400, result.error);
    if (result.spam) return reply(200); // pretend it worked so the bot moves on
    if (!mailTransporter) return reply(503, 'The contact form is temporarily unavailable.');
    if (totalEmailLimit.isLimited('all')) return reply(429, TOO_MANY);

    const { name, email, message } = result.value;
    try {
      await mailTransporter.sendMail({
        from: gmailUser,
        to: process.env['CONTACT_TO_EMAIL'] || gmailUser,
        replyTo: { name, address: email },
        subject: `New contact form message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      });
      totalEmailLimit.record('all');
      return reply(200);
    } catch (error) {
      console.error(
        '[contact] Failed to send email:',
        error instanceof Error ? error.message : error,
      );
      return reply(500, 'Sorry, the message could not be sent. Please email us directly.');
    }
  },
);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/* ------------------------------------------------------------------ pages and files */

// Addresses used before the November 2026 URL clean-up.
const MOVED: Record<string, string> = {
  '/ai-automatization': '/ai-automation',
  '/ui/ux_design': '/ui-ux-design',
};
app.get(Object.keys(MOVED), (req, res) => {
  res.redirect(301, MOVED[req.path.replace(/\/+$/, '')] ?? '/');
});

const HASHED_FILE = /(?:^|\/)(?:main|polyfills|styles|chunk)-[A-Z0-9]{8}\.(?:js|css)$|^media\//;

app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res: Response, filePath: string) => {
      const file = relative(browserDistFolder, filePath).split(sep).join('/');
      if (file.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (HASHED_FILE.test(file)) {
        // File names change on every build, so these can be cached forever.
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        // public/ files (video, images, robots.txt...) keep their names, so cache them briefly.
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  }),
);

/** Render the Angular app for every other request (unknown pages get the 404 page). */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

app.use((_req, res) => {
  res.status(404).type('text/plain').send('Not found');
});

/** Never send stack traces or file paths to visitors. */
const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  const status =
    typeof error?.status === 'number' && error.status >= 400 && error.status < 600
      ? error.status
      : 500;
  if (status >= 500) console.error('[server]', error);
  if (res.headersSent) return next(error);

  if (req.path === '/api/contact' && req.is('application/x-www-form-urlencoded')) {
    res.redirect(303, '/contact?status=error');
  } else if (req.path.startsWith('/api/')) {
    const message =
      status === 413 ? 'Message too long.' : status < 500 ? 'Bad request.' : 'Server error.';
    res.status(status).json({ error: message });
  } else {
    res
      .status(status)
      .type('text/plain')
      .send(status < 500 ? 'Bad request' : 'Server error');
  }
};
app.use(errorHandler);

/**
 * Start the server if this module is the main entry point, or it is run via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (runningStandalone) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
