import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Automation } from './automation';

describe('Automation', () => {
  let fixture: ComponentFixture<Automation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Automation],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Automation);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
