import { Component } from '@angular/core'
import { RouterOutlet } from '@angular/router'
import { Navbar } from './shared/navbar.component'

@Component({
  selector: 'app-root',
  template: `
    <div class="min-h-screen flex flex-col">
      <app-navbar></app-navbar>
      <div class="flex-1 max-w-7xl mx-auto w-full px-4 py-4">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  standalone: true,
  imports: [Navbar, RouterOutlet]
})
export class AppComponent {}


