import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Atom } from './atom';

describe('Atom', () => {
  let fixture: ComponentFixture<Atom>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Atom],
    }).compileComponents();

    fixture = TestBed.createComponent(Atom);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
