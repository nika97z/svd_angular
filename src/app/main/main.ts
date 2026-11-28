import { Component } from '@angular/core';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Hero } from '../hero/hero';
import { WorkProcess } from '../work-process/work-process';

/** The home page. */
@Component({
  selector: 'app-main',
  imports: [Header, Hero, WorkProcess, Footer],
  templateUrl: './main.html',
})
export class Main {}
