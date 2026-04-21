import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  adminOnly?: boolean;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.css']
})
export class ShellComponent {
  auth   = inject(AuthService);
  router = inject(Router);

  loggingOut = signal(false);

  navItems: NavItem[] = [
    { label: 'Dashboard',   icon: '⬡', route: '/dashboard' },
    { label: 'Converter',   icon: '⇄', route: '/convert' },
    { label: 'Arithmetic',  icon: '∑', route: '/arithmetic' },
    { label: 'History',     icon: '◷', route: '/history' },
    { label: 'Profile',     icon: '◎', route: '/profile' },
  ];

  adminItems: NavItem[] = [
    { label: 'Users',       icon: '◈', route: '/admin/users',      adminOnly: true },
    { label: 'Statistics',  icon: '▦', route: '/admin/statistics', adminOnly: true },
  ];

  get isAdmin() { return this.auth.isAdmin(); }
  get user()    { return this.auth.currentUser(); }

  get initials(): string {
    const u = this.user;
    if (!u) return '?';
    return `${u.firstName?.[0] ?? ''}${u.lastName?.[0] ?? ''}`.toUpperCase() || u.username[0].toUpperCase();
  }

  logout(): void {
    this.loggingOut.set(true);
    this.auth.logout().subscribe({
      next: () => this.loggingOut.set(false),
      error: () => this.loggingOut.set(false)
    });
  }
}
