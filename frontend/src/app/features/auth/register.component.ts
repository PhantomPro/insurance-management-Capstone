import { Component, inject, signal } from '@angular/core'
import { Router, RouterLink } from '@angular/router'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { AuthService } from '../../core/services/auth.service'

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <div class="min-h-screen flex items-center justify-center px-4">
    <div class="w-full max-w-md bg-white rounded-xl shadow p-6">
      <h1 class="text-2xl font-semibold mb-4">Create account</h1>
      <div *ngIf="error()" class="mb-3 text-sm text-red-600">{{ error() }}</div>
      <div *ngIf="success()" class="mb-3 text-sm text-green-600">{{ success() }}</div>
      <form (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label class="block text-sm text-gray-700 mb-1">Name</label>
          <input [(ngModel)]="name" name="name" required class="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label class="block text-sm text-gray-700 mb-1">Email</label>
          <input [(ngModel)]="email" name="email" type="email" required class="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label class="block text-sm text-gray-700 mb-1">Password</label>
          <input [(ngModel)]="password" name="password" type="password" required class="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <button [disabled]="loading()" class="w-full bg-indigo-600 text-white rounded-md py-2 hover:bg-indigo-500 disabled:opacity-60">
          {{ loading() ? 'Creating…' : 'Register' }}
        </button>
      </form>
      <p class="text-sm text-gray-600 mt-4">Have an account? <a routerLink="/login" class="text-indigo-600">Login</a></p>
    </div>
  </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService)
  private router = inject(Router)

  name = ''
  email = ''
  password = ''
  loading = signal(false)
  error = signal('')
  success = signal('')

  onSubmit() {
    this.error.set('')
    this.success.set('')
    this.loading.set(true)
    this.auth.register(this.name, this.email, this.password).subscribe({
      next: () => {
        this.success.set('Registration successful. You can now login.')
        setTimeout(()=> this.router.navigateByUrl('/login'), 800)
      },
      error: (e) => {
        this.error.set(e?.error?.message || 'Registration failed')
        this.loading.set(false)
      }
    })
  }
}








