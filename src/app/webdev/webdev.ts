import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Atom } from '../atom/atom';
import { Footer } from '../footer/footer';
import { Logo } from '../shared/logo';
import { MenuState } from '../shared/menu-state';
import { Spotlight } from '../shared/spotlight';
import { NAV_LINKS } from '../site.config';

/**
 * Template shared by the four service pages. The default input values are the
 * Web Development content; the other pages pass their own text.
 */
@Component({
  selector: 'app-webdev',
  imports: [RouterLink, RouterLinkActive, Atom, Footer, Logo, Spotlight],
  templateUrl: './webdev.html',
  styleUrl: './webdev.scss',
  host: { '(document:keydown.escape)': 'onEscape()' },
})
export class Webdev {
  readonly mainTitle = input('Custom Websites That Drive Results');
  readonly main21Line1 = input('WEBSITE');
  readonly main21Line2 = input('DESIGN');
  readonly main22Line1 = input('AND');
  readonly main22Line2 = input('DEVELOPMENT');
  readonly approachTitle = input('Our');
  readonly approachSubtitle = input('Approach');
  readonly approachSubtitle2 = input('and');
  readonly approachSubtitle3 = input('Work Specifics');
  readonly approachDescription = input(
    'At SVD Pixel, our approach to web development is built on collaboration, innovation, and delivering results that matter. Every business is different, so we take the time to understand your goals and audience before writing a single line of code. Our developers work closely with you to build custom, high-performing websites tailored to your brand.',
  );

  readonly serv1Title = input('Custom Web Development');
  readonly serv1Desc = input(
    'We build websites from scratch, tailored to your brand, your goals, and the way your customers actually browse. No bloated templates, no unnecessary plugins — just clean, fast code built to last.',
  );
  readonly serv2Title = input('Shopify & E-Commerce');
  readonly serv2Desc = input(
    'From product pages to checkout, we build online stores that are easy to manage and even easier to buy from, so every visit has a real chance of becoming a sale.',
  );
  readonly serv3Title = input('Mobile-First, Responsive Design');
  readonly serv3Desc = input(
    'Every site we build looks and works great on any screen size, because most of your visitors are on their phones before they ever touch a desktop.',
  );
  readonly serv4Title = input('SEO & Performance Optimization');
  readonly serv4Desc = input(
    "We optimize every page for speed and search from day one, so your site loads fast, ranks well, and doesn't lose visitors before they even see it.",
  );
  readonly serv5Title = input('Ongoing Support & Maintenance');
  readonly serv5Desc = input(
    "Launch day isn't the finish line. We stay on to handle updates, fixes, and improvements, so your site keeps running smoothly long after it goes live.",
  );

  protected readonly services = computed(() => [
    { title: this.serv1Title(), description: this.serv1Desc() },
    { title: this.serv2Title(), description: this.serv2Desc() },
    { title: this.serv3Title(), description: this.serv3Desc() },
    { title: this.serv4Title(), description: this.serv4Desc() },
    { title: this.serv5Title(), description: this.serv5Desc() },
  ]);

  protected readonly links = NAV_LINKS;
  protected readonly menu = new MenuState();
  /** Index of the service whose description is open, or null. */
  protected readonly openService = signal<number | null>(null);
  /** The 3D atom (three.js) is only downloaded on screens wider than 500px, where it is shown. */
  protected readonly showAtom = signal(false);
  /** Pauses the atom animation once the hero has scrolled out of view. */
  protected readonly heroVisible = signal(true);

  private readonly document = inject(DOCUMENT);
  private readonly burger = viewChild.required<ElementRef<HTMLButtonElement>>('burger');
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.showAtom.set(matchMedia('(min-width: 501px)').matches);
      const observer = new IntersectionObserver(([entry]) =>
        this.heroVisible.set(entry.isIntersecting),
      );
      observer.observe(this.hero().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected toggleService(index: number): void {
    this.openService.update((open) => (open === index ? null : index));
  }

  protected scrollToDetails(): void {
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.document
      .getElementById('details')
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  protected onEscape(): void {
    if (!this.menu.isOpen()) return;
    this.menu.close();
    this.burger().nativeElement.focus();
  }
}
