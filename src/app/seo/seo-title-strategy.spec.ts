import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { SeoTitleStrategy } from './seo-title-strategy';

@Component({ template: '' })
class Blank {}

describe('SeoTitleStrategy', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'web-development',
            component: Blank,
            title: 'Web Development | SVD Pixel',
            data: { description: 'Custom websites.' },
          },
          {
            path: '**',
            component: Blank,
            title: 'Page not found | SVD Pixel',
            data: { noindex: true },
          },
        ]),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
  });

  it('sets the title, description, canonical link and social tags for each page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/web-development?ref=newsletter');

    const meta = TestBed.inject(Meta);
    expect(TestBed.inject(Title).getTitle()).toBe('Web Development | SVD Pixel');
    expect(meta.getTag('name="description"')?.content).toBe('Custom websites.');
    expect(meta.getTag('property="og:title"')?.content).toBe('Web Development | SVD Pixel');
    expect(meta.getTag('property="og:url"')?.content).toBe('https://svdpixel.com/web-development');
    expect(
      TestBed.inject(DOCUMENT).querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ).toBe('https://svdpixel.com/web-development');
    expect(meta.getTag('name="robots"')).toBeNull();
  });

  it('keeps unknown pages out of search results', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/does-not-exist');

    expect(TestBed.inject(Meta).getTag('name="robots"')?.content).toBe('noindex');
    expect(TestBed.inject(DOCUMENT).querySelector('link[rel="canonical"]')).toBeNull();
  });
});
