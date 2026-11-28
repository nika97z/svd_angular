import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Hero } from './hero';

describe('Hero', () => {
  let fixture: ComponentFixture<Hero>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hero],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Hero);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('has a single h1 headline', () => {
    expect(element.querySelectorAll('h1').length).toBe(1);
  });

  it('loads the video from the lowercase file name used in public/, relative to <base href>', () => {
    expect(element.querySelector('video')?.getAttribute('src')).toBe('hero.mp4');
  });

  it('gives each card a keyboard-reachable Explore link with a distinct name', () => {
    const explore = [...element.querySelectorAll<HTMLAnchorElement>('.explore')];
    expect(explore.map((a) => a.getAttribute('href'))).toEqual([
      '/web-development',
      '/chatbot',
      '/ai-automation',
      '/ui-ux-design',
    ]);
    expect(new Set(explore.map((a) => a.textContent?.trim())).size).toBe(4);
    for (const overlay of element.querySelectorAll('.card-link')) {
      expect(overlay.getAttribute('tabindex')).toBe('-1');
    }
  });
});
