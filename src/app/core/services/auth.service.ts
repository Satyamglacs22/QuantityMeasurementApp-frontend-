import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize, tap, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, UserInfo } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  private http   = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<UserInfo | null>(this.loadStoredUser());
  isLoggedIn  = signal<boolean>(!!this.loadStoredToken());

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, payload).pipe(
      tap(res => { if (res.success) this.storeSession(res); })
    );
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, payload).pipe(
      tap(res => { if (res.success) this.storeSession(res); })
    );
  }

  logout(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<AuthResponse>(`${this.baseUrl}/logout`, { refreshToken }).pipe(
      finalize(() => this.clearSession())
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<AuthResponse>(`${this.baseUrl}/refresh-token`, { refreshToken }).pipe(
      tap(res => { if (res.success) this.storeSession(res); })
    );
  }

  getProfile(): Observable<UserInfo> {
    return this.http.get<UserInfo>(`${this.baseUrl}/profile`);
  }

  getAuthStatus(): Observable<{ isAuthenticated: boolean; username: string; userId: string }> {
    return this.http.get<any>(`${this.baseUrl}/status`);
  }

  getGoogleLoginUrl(): string {
    return `${this.baseUrl}/google/login`;
  }

  getToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'Admin';
  }

  private storeSession(res: AuthResponse): void {
    if (res.accessToken)  localStorage.setItem('accessToken',  res.accessToken);
    if (res.refreshToken) localStorage.setItem('refreshToken', res.refreshToken);
    if (res.user) {
      localStorage.setItem('user', JSON.stringify(res.user));
      this.currentUser.set(res.user);
    }
    this.isLoggedIn.set(true);
  }

  private clearSession(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    // After logout go to dashboard (public), not login
    this.router.navigate(['/dashboard']);
  }

  private loadStoredToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private loadStoredUser(): UserInfo | null {
    const raw = localStorage.getItem('user');
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  }
}