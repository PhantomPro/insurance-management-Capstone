import { inject } from '@angular/core'
import { CanActivateFn, Router, UrlTree } from '@angular/router'

export const AuthGuard: CanActivateFn = () => {
  const router = inject(Router)
  const token = localStorage.getItem('im_token')
  if (token) return true
  return router.parseUrl('/login') as UrlTree
}








