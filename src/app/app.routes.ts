import { Routes } from '@angular/router';
import { authGuard }  from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  // ── Auth (guest only) ──
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/auth-layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      { path: 'login',    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // ── Auth callback (Google OAuth) ──
  {
    path: 'auth/callback',
    loadComponent: () => import('./features/auth/auth-callback/auth-callback.component').then(m => m.AuthCallbackComponent)
  },

  // ── Shell (no top-level guard — routes below decide individually) ──
  {
    path: '',
    loadComponent: () => import('./shared/components/shell/shell.component').then(m => m.ShellComponent),
    children: [
      // ── Public: no login needed ──
      { path: 'dashboard',  loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'convert',    loadComponent: () => import('./features/converter/converter.component').then(m => m.ConverterComponent) },
      { path: 'arithmetic', loadComponent: () => import('./features/arithmetic/arithmetic.component').then(m => m.ArithmeticComponent) },

      // ── Protected: login required ──
      { path: 'history', canActivate: [authGuard], loadComponent: () => import('./features/history/history.component').then(m => m.HistoryComponent) },
      { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./features/auth/profile/profile.component').then(m => m.ProfileComponent) },

      {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
          { path: 'users',      loadComponent: () => import('./features/admin/users/users.component').then(m => m.UsersComponent) },
          { path: 'statistics', loadComponent: () => import('./features/admin/stats/stats.component').then(m => m.StatsComponent) },
          { path: '', redirectTo: 'users', pathMatch: 'full' }
        ]
      }
    ]
  },

  { path: '**', redirectTo: 'dashboard' }
];