import { Routes } from '@angular/router';
import { Main } from './main/main';

/**
 * `title` and `data.description` feed the <title>, meta description and social-preview tags
 * (see seo/seo-title-strategy.ts). Every page except the home page is loaded on demand, so
 * visitors only download three.js when they open a service page.
 * When adding a route, also add it to app.routes.server.ts and public/sitemap.xml.
 */
export const routes: Routes = [
  {
    path: '',
    component: Main,
    title: 'SVD Pixel | Websites That Perform',
    data: {
      description:
        'SVD Pixel designs fast, responsive websites and Shopify stores, builds AI chatbots and automates the busywork so you can focus on running your business.',
    },
  },
  {
    path: 'web-development',
    loadComponent: () => import('./webdev/webdev').then((m) => m.Webdev),
    title: 'Web Development | SVD Pixel',
    data: {
      description:
        'Custom websites and Shopify stores built from scratch: mobile-first, fast, optimised for search and supported long after launch.',
    },
  },
  {
    path: 'chatbot',
    loadComponent: () => import('./chatbot/chatbot').then((m) => m.Chatbot),
    title: 'AI Chatbots | SVD Pixel',
    data: {
      description:
        'AI chatbots trained on your business that answer customers 24/7, qualify leads and book appointments on your website, WhatsApp or Instagram.',
    },
  },
  {
    path: 'ai-automation',
    loadComponent: () => import('./automation/automation').then((m) => m.Automation),
    title: 'AI Automation | SVD Pixel',
    data: {
      description:
        'Workflow automation and AI-powered data processing that connect your tools, remove manual busywork and free your team for higher-value work.',
    },
  },
  {
    path: 'ui-ux-design',
    loadComponent: () => import('./ui-ux-design/ui-ux-design').then((m) => m.UiUxDesign),
    title: 'UI/UX Design | SVD Pixel',
    data: {
      description:
        'User research, wireframes, prototypes and brand-aligned interface design that turn confused visitors into confident customers.',
    },
  },
  {
    path: 'contact',
    loadComponent: () => import('./contact/contact').then((m) => m.Contact),
    title: 'Contact | SVD Pixel',
    data: {
      description: 'Tell us about your project. We reply within one working day.',
    },
  },
  {
    path: 'privacy',
    loadComponent: () => import('./privacy/privacy').then((m) => m.Privacy),
    title: 'Privacy Policy | SVD Pixel',
    data: {
      description: 'How SVD Pixel handles the information you send through this website.',
    },
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
    title: 'Page not found | SVD Pixel',
    data: { noindex: true },
  },
];
