import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Runnertext } from './runnertext';

describe('Runnertext', () => {
  let fixture: ComponentFixture<Runnertext>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Runnertext],
    }).compileComponents();

    fixture = TestBed.createComponent(Runnertext);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
