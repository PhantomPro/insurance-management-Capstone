import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { catchError, timeout, throwError } from 'rxjs'
import { Router } from '@angular/router'

interface LoginResponse { token: string; user: { id: string; role: 'CUSTOMER'|'AGENT'|'ADMIN' } }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = '/api/v1/auth'

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${this.base}/login`, { email, password }).pipe(
      timeout(10000),
      catchError((e)=> throwError(()=> e))
    )
  }

  register(name: string, email: string, password: string) {
    return this.http.post(`${this.base}/register`, { name, email, password }).pipe(
      timeout(10000),
      catchError((e)=> throwError(()=> e))
    )
  }

  setSession(token: string, role: string, userId?: string) {
    const normalizedRole = (role || '').toUpperCase()
    localStorage.setItem('im_token', token)
    localStorage.setItem('im_role', normalizedRole)
    if (userId) {
      localStorage.setItem('im_userId', userId)
    }
  }

  logout() {
    localStorage.removeItem('im_token')
    localStorage.removeItem('im_role')
    localStorage.removeItem('im_userId')
    this.router.navigateByUrl('/login')
  }
}



