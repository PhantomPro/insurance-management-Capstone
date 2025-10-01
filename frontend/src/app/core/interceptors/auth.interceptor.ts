import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http'
import { catchError, throwError } from 'rxjs'

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('im_token')
  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
  }
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // Only clear session and redirect on 401 (Unauthorized) errors
      // 403 (Forbidden) errors might be due to insufficient permissions, not invalid tokens
      if (err.status === 401) {
        // If token invalid/expired, clear session and navigate to login
        localStorage.removeItem('im_token')
        localStorage.removeItem('im_role')
        localStorage.removeItem('im_userId')
        // use location to avoid DI here
        if (!location.pathname.startsWith('/login')) {
          location.href = '/login'
        }
      }
      return throwError(() => err)
    })
  )
}



