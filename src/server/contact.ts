/**
 * Validation and abuse protection for POST /api/contact.
 * Kept free of Node/Express imports so it can be unit tested.
 */

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export const CONTACT_LIMITS = { name: 100, email: 254, message: 5000 } as const;

/**
 * Deliberately simple: one "@", a dot in the domain, and none of the characters that let a
 * single field turn into several addresses (commas, semicolons, quotes, angle brackets...).
 */
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[a-z0-9-]{2,}$/i;

export type ContactValidation =
  { ok: true; value: ContactMessage; spam: boolean } | { ok: false; error: string };

export function validateContact(body: unknown): ContactValidation {
  const fields = (body !== null && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

  const name = text(fields['name']).replace(/\s+/g, ' ');
  const email = text(fields['email']);
  const message = text(fields['message']);
  // Honeypot: the "company" field is hidden from people, so anything in it was typed by a bot.
  const spam = text(fields['company']).length > 0;

  if (!name || !email || !message) {
    return { ok: false, error: 'Please fill in your name, email and message.' };
  }
  if (
    name.length > CONTACT_LIMITS.name ||
    email.length > CONTACT_LIMITS.email ||
    message.length > CONTACT_LIMITS.message
  ) {
    return { ok: false, error: 'One of the fields is too long.' };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  return { ok: true, value: { name, email, message }, spam };
}

/** In-memory sliding-window limiter. Good enough for a single server process. */
export class RateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
  ) {}

  /** True if `key` has already used up its allowance in the current window. */
  isLimited(key: string, now = Date.now()): boolean {
    return this.recent(key, now).length >= this.max;
  }

  record(key: string, now = Date.now()): void {
    this.hits.set(key, [...this.recent(key, now), now]);
  }

  /** Forget keys with no recent activity so memory use stays bounded. */
  prune(now = Date.now()): void {
    for (const key of this.hits.keys()) {
      if (this.recent(key, now).length === 0) this.hits.delete(key);
    }
  }

  private recent(key: string, now: number): number[] {
    return (this.hits.get(key) ?? []).filter((time) => now - time < this.windowMs);
  }
}
