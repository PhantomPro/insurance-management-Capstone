import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink],
  template: `
  <aside class="w-full sm:w-60 shrink-0 border-r bg-white">
    <div class="p-4 font-semibold text-gray-700">Menu</div>
    <nav class="flex flex-col">
      <a routerLink="/customer" class="px-4 py-2 hover:bg-gray-50 text-gray-700">Customer</a>
      <a routerLink="/agent" class="px-4 py-2 hover:bg-gray-50 text-gray-700">Agent</a>
      <a routerLink="/admin" class="px-4 py-2 hover:bg-gray-50 text-gray-700">Admin</a>
    </nav>
  </aside>
  `
})
export class Sidebar {}


