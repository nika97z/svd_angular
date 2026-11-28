import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { Globe } from '../globe/globe';

/** "About studio" section with the rotating globe and the scrolling list of services. */
@Component({
  selector: 'app-work-process',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Globe],
  templateUrl: './work-process.html',
  styleUrl: './work-process.scss',
})
export class WorkProcess {
  protected readonly words = [
    'WEB',
    'DEVELOPMENT',
    'CHATBOTS',
    'AUTOMATION',
    'UI/UX',
    'DESIGN',
    'STRATEGY',
    'GROWTH',
    'SUPPORT',
    'SVD PIXEL',
  ];
  /** Four identical sets; the animation moves the strip by exactly one set and repeats. */
  protected readonly copies = [0, 1, 2, 3];

  private readonly text = viewChild.required<ElementRef<HTMLElement>>('textContainer');

  constructor() {
    const destroyRef = inject(DestroyRef);

    // Fade the text in when it scrolls into view. Without JavaScript, or if it is already on
    // screen, the text simply stays visible.
    afterNextRender(() => {
      const element = this.text().nativeElement;
      if (typeof IntersectionObserver === 'undefined') return;
      if (element.getBoundingClientRect().top < window.innerHeight) return;

      element.classList.add('pending');
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          element.classList.add('animate');
          observer.disconnect();
        },
        { threshold: 0.2 },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
