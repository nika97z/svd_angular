import { Component, ElementRef, afterNextRender, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Spotlight } from '../shared/spotlight';

interface ServiceCard {
  /** Extra class used for the card borders. */
  cls: string;
  link: string;
  title: string;
  /** Short name read out by screen readers after "Explore". */
  name: string;
  text: string;
}

@Component({
  selector: 'app-hero',
  imports: [RouterLink, Spotlight],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly cards: readonly ServiceCard[] = [
    {
      cls: 'web',
      link: '/web-development',
      title: 'Web Development',
      name: 'web development',
      text: 'Custom-built or Shopify-powered, we design fast, responsive websites engineered to turn visitors into paying customers.',
    },
    {
      cls: 'chat',
      link: '/chatbot',
      title: 'AI Chatbots That Never Sleep',
      name: 'AI chatbots',
      text: 'Smart, conversational chatbots that answer questions, qualify leads, and support your customers around the clock.',
    },
    {
      cls: 'ai',
      link: '/ai-automation',
      title: 'Automation That Saves You Hours',
      name: 'AI automation',
      text: 'We connect your tools and streamline repetitive workflows, so your team can focus on the work that actually grows the business.',
    },
    {
      cls: 'ui',
      link: '/ui-ux-design',
      title: 'UI/UX Design',
      name: 'UI/UX design',
      text: 'Clean, intuitive interfaces built on real user research, designed to make every interaction simple and on-brand.',
    },
  ];

  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('heroVideo');

  constructor() {
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.video().nativeElement.pause();
      }
    });
  }
}
