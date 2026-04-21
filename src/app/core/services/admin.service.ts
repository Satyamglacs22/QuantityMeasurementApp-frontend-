import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminUser, UpdateRoleRequest, UserStatistics } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly baseUrl = `${environment.apiBaseUrl}/admin`;

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.baseUrl}/users`);
  }

  getStatistics(): Observable<UserStatistics> {
    return this.http.get<UserStatistics>(`${this.baseUrl}/statistics`);
  }

  updateUserRole(id: number, payload: UpdateRoleRequest): Observable<{ message: string; role: string }> {
    return this.http.put<{ message: string; role: string }>(`${this.baseUrl}/users/${id}/role`, payload);
  }

  deactivateUser(id: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/users/${id}/deactivate`, {});
  }
}
