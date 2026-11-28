import { RateLimiter, validateContact } from './contact';

describe('validateContact', () => {
  const valid = { name: '  Ann   Lee ', email: 'ann@example.com', message: ' Hello ' };

  it('accepts a normal message and tidies the whitespace', () => {
    expect(validateContact(valid)).toEqual({
      ok: true,
      spam: false,
      value: { name: 'Ann Lee', email: 'ann@example.com', message: 'Hello' },
    });
  });

  it('rejects missing fields and values that are not plain text', () => {
    expect(validateContact(null).ok).toBe(false);
    expect(validateContact({}).ok).toBe(false);
    expect(validateContact({ ...valid, message: '   ' }).ok).toBe(false);
    expect(validateContact({ ...valid, email: ['a@b.co', 'c@d.co'] }).ok).toBe(false);
    expect(validateContact({ ...valid, name: { toString: null } }).ok).toBe(false);
  });

  it('rejects anything that is not a single email address', () => {
    for (const email of [
      'not-an-email',
      'a@b',
      'a@b.co, c@d.co',
      'a@b.co;c@d.co',
      'X <x@evil.example>',
      '"a"@b.co',
    ]) {
      expect(validateContact({ ...valid, email }).ok).toBe(false);
    }
  });

  it('rejects fields that are too long', () => {
    expect(validateContact({ ...valid, name: 'x'.repeat(101) }).ok).toBe(false);
    expect(validateContact({ ...valid, message: 'x'.repeat(5001) }).ok).toBe(false);
  });

  it('flags submissions that fill in the hidden honeypot field as spam', () => {
    const result = validateContact({ ...valid, company: 'Acme' });
    expect(result.ok && result.spam).toBe(true);
  });
});

describe('RateLimiter', () => {
  it('blocks a visitor after the limit and lets them back in when the window passes', () => {
    const limiter = new RateLimiter(2, 1000);
    limiter.record('visitor-a', 0);
    limiter.record('visitor-a', 100);

    expect(limiter.isLimited('visitor-a', 200)).toBe(true);
    expect(limiter.isLimited('visitor-b', 200)).toBe(false);
    expect(limiter.isLimited('visitor-a', 1101)).toBe(false);
  });

  it('keeps counting correctly after pruning old entries', () => {
    const limiter = new RateLimiter(1, 1000);
    limiter.record('visitor-a', 0);
    limiter.prune(5000);
    expect(limiter.isLimited('visitor-a', 5000)).toBe(false);
    limiter.record('visitor-a', 5000);
    expect(limiter.isLimited('visitor-a', 5001)).toBe(true);
  });
});
