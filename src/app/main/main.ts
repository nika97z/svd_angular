import { Component } from '@angular/core';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Hero } from '../hero/hero';
import { Runnertext } from '../runnertext/runnertext';
import { WorkProcess } from '../work-process/work-process';

/** The home page. */
@Component({
  selector: 'app-main',
  imports: [Header, Hero, Runnertext, WorkProcess, Footer],
  templateUrl: './main.html',
})
export class Main {}
