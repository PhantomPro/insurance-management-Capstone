import { inject } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router'

export const RoleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const router = inject(Router)
  const role = (localStorage.getItem('im_role') || '').toUpperCase()
  const allowed = ((route.data?.['roles'] as string[]) || []).map(r=>r.toUpperCase())
  if (allowed.includes(role)) return true
  // redirect to appropriate dashboard if signed-in but wrong role
  if (role === 'ADMIN') return router.parseUrl('/admin')
  if (role === 'AGENT') return router.parseUrl('/agent')
  if (role === 'CUSTOMER') return router.parseUrl('/customer')
  return router.parseUrl('/login')
}



