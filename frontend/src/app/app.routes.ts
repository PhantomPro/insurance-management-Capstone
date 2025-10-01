import { Routes } from '@angular/router'
import { AuthGuard } from './core/guards/auth.guard'
import { RoleGuard } from './core/guards/role.guard'

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },

  {
    path: 'customer',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['CUSTOMER'] },
    loadComponent: () => import('./features/customer/dashboard-customer.component').then(m => m.DashboardCustomerComponent)
  },
  {
    path: 'agent',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['AGENT'] },
    loadComponent: () => import('./features/agent/dashboard-agent.component').then(m => m.DashboardAgentComponent)
  },
  {
    path: 'admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN'] },
    loadComponent: () => import('./features/admin/dashboard-admin.component').then(m => m.DashboardAdminComponent)
  },
  { path: '**', redirectTo: 'login' }
]



