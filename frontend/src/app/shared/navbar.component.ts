import { Component, inject, OnInit, OnDestroy } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink, Router, NavigationEnd } from '@angular/router'
import { AuthService } from '../core/services/auth.service'
import { filter } from 'rxjs/operators'

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <nav class="w-full border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
    <div class="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
      <a routerLink="/" class="text-xl font-semibold text-indigo-600">Insurance</a>
      <div class="flex items-center gap-3 text-sm text-gray-600">
        <span *ngIf="userRole === 'customer'" class="px-3 py-2 text-indigo-600 hover:text-indigo-800 font-medium cursor-default border-b-2 border-indigo-600">
          Customer
        </span>
        <span *ngIf="userRole === 'agent'" class="px-3 py-2 text-indigo-600 hover:text-indigo-800 font-medium cursor-default border-b-2 border-indigo-600">
          Agent
        </span>
        <span *ngIf="userRole === 'admin'" class="px-3 py-2 text-indigo-600 hover:text-indigo-800 font-medium cursor-default border-b-2 border-indigo-600">
          Admin
        </span>
        <button (click)="logout()" class="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm font-medium">
          Logout
        </button>
      </div>
    </div>
  </nav>
  `
})
export class Navbar implements OnInit, OnDestroy {
  private authService = inject(AuthService)
  private router = inject(Router)
  
  userRole: string = ''
  private routerSubscription: any

  ngOnInit() {
    this.updateUserRole()
    
    // Listen for route changes to update role
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateUserRole()
      })
    
    // Listen for storage changes (when user logs in/out in another tab)
    window.addEventListener('storage', () => {
      this.updateUserRole()
    })
    
    // Check role every 2 seconds as a fallback
    setInterval(() => {
      this.updateUserRole()
    }, 2000)
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe()
    }
  }

  private updateUserRole() {
    const role = localStorage.getItem('im_role') || ''
    this.userRole = role.toLowerCase()
  }

  logout() {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout()
      this.updateUserRole() // Update role immediately after logout
    }
  }
}


