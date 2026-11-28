/**
 * Site-wide settings shared by the Angular app and the Express server (src/server.ts).
 * Change contact details, social links and navigation here, not in individual templates.
 */

export const SITE_URL = 'https://svdpixel.com';
export const SITE_NAME = 'SVD Pixel';
export const CONTACT_EMAIL = 'support@svdpixel.com';

/**
 * The chatbot embedded at the bottom-right of every page.
 * Set to an empty string to switch the widget off, e.g. while the chatbot backend is offline.
 */
export const CHATBOT_URL: string = 'https://chatbot.svdpixel.com';

export interface SocialLink {
  label: string;
  href: string;
  icon: 'facebook' | 'instagram';
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61572085522923',
    icon: 'facebook',
  },
  { label: 'Instagram', href: 'https://www.instagram.com/svdpixel/', icon: 'instagram' },
];

export interface NavLink {
  path: string;
  label: string;
}

/** The same menu is shown on every page. */
export const NAV_LINKS: readonly NavLink[] = [
  { path: '/', label: 'Home' },
  { path: '/web-development', label: 'Web Development' },
  { path: '/chatbot', label: 'AI Chatbot' },
  { path: '/ai-automation', label: 'AI Automation' },
  { path: '/ui-ux-design', label: 'UI/UX Design' },
  { path: '/contact', label: 'Contact' },
];
