import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;z-index:1;position:relative">
      <span class="spinner" style="width:32px;height:32px;border-width:3px"></span>
      <p style="color:var(--muted);font-size:0.9rem">Completing sign-in…</p>
      <p *ngIf="error" class="alert alert-error" style="max-width:400px">{{ error }}</p>
    </div>
  `
})
export class AuthCallbackComponent implements OnInit {
  private route  = inject(ActivatedRoute);
  private router = inject(Router);
  private auth   = inject(AuthService);

  error = '';

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const accessToken  = params.get('accessToken');
    const refreshToken = params.get('refreshToken');
    const userRaw      = params.get('user');
    const errorParam   = params.get('error');

    if (errorParam) {
      this.error = decodeURIComponent(errorParam);
      setTimeout(() => this.router.navigate(['/auth/login']), 3000);
      return;
    }

    if (accessToken && refreshToken && userRaw) {
      try {
        const user = JSON.parse(decodeURIComponent(userRaw));
        localStorage.setItem('accessToken',  accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
        this.auth.currentUser.set(user);
        this.auth.isLoggedIn.set(true);
        this.router.navigate(['/dashboard']);
      } catch {
        this.error = 'Failed to process login response.';
        setTimeout(() => this.router.navigate(['/auth/login']), 3000);
      }
    } else {
      this.router.navigate(['/auth/login']);
    }
  }
}
