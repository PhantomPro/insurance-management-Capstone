import { Component, inject, signal } from '@angular/core'
import { Router, RouterLink } from '@angular/router'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { AuthService } from '../../core/services/auth.service'

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <div class="min-h-screen flex items-center justify-center px-4">
    <div class="w-full max-w-md bg-white rounded-xl shadow p-6">
      <h1 class="text-2xl font-semibold mb-4">Sign in</h1>
      <div *ngIf="error()" class="mb-3 text-sm text-red-600">{{ error() }}</div>
      <form (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label class="block text-sm text-gray-700 mb-1">Email</label>
          <input [(ngModel)]="email" name="email" type="email" required class="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label class="block text-sm text-gray-700 mb-1">Password</label>
          <input [(ngModel)]="password" name="password" type="password" required class="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <button [disabled]="loading()" class="w-full bg-indigo-600 text-white rounded-md py-2 hover:bg-indigo-500 disabled:opacity-60">
          {{ loading() ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
      <p class="text-sm text-gray-600 mt-4">No account? <a routerLink="/register" class="text-indigo-600">Register</a></p>
    </div>
  </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService)
  private router = inject(Router)

  email = ''
  password = ''
  loading = signal(false)
  error = signal('')

  onSubmit() {
    this.error.set('')
    this.loading.set(true)
    this.auth.login(this.email, this.password).subscribe({
      next: (res) => {
        this.auth.setSession(res.token, res.user.role as any, res.user.id)
        const role = (res.user.role || '').toUpperCase()
        const dest = role === 'ADMIN' ? '/admin' : role === 'AGENT' ? '/agent' : '/customer'
        this.router.navigateByUrl(dest)
      },
      error: (e) => {
        const msg = e?.error?.message || e?.message || 'Login failed'
        this.error.set(msg)
        this.loading.set(false)
      }
    })
  }
}



