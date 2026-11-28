import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { UiUxDesign } from './ui-ux-design';

describe('UiUxDesign', () => {
  let fixture: ComponentFixture<UiUxDesign>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiUxDesign],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(UiUxDesign);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
