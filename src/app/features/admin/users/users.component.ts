import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { AdminUser } from '../../../core/models/admin.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {
  private adminSvc = inject(AdminService);

  loading    = signal(true);
  users      = signal<AdminUser[]>([]);
  errorMsg   = signal('');
  successMsg = signal('');
  actionId   = signal<number | null>(null);

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.loading.set(true);
    this.adminSvc.getAllUsers().subscribe({
      next: u  => { this.users.set(u); this.loading.set(false); },
      error: e => { this.errorMsg.set(e?.error?.message ?? 'Failed to load users.'); this.loading.set(false); }
    });
  }

  setRole(user: AdminUser, role: string): void {
    if (user.role === role) return;
    this.actionId.set(user.id);
    this.successMsg.set('');
    this.errorMsg.set('');

    this.adminSvc.updateUserRole(user.id, { role }).subscribe({
      next: res => {
        const updated = this.users().map(u => u.id === user.id ? { ...u, role } : u);
        this.users.set(updated);
        this.successMsg.set(res.message);
        this.actionId.set(null);
      },
      error: e => { this.errorMsg.set(e?.error?.message ?? 'Failed to update role.'); this.actionId.set(null); }
    });
  }

  deactivate(user: AdminUser): void {
    if (!user.isActive) return;
    this.actionId.set(user.id);
    this.successMsg.set('');
    this.errorMsg.set('');

    this.adminSvc.deactivateUser(user.id).subscribe({
      next: res => {
        const updated = this.users().map(u => u.id === user.id ? { ...u, isActive: false } : u);
        this.users.set(updated);
        this.successMsg.set(res.message);
        this.actionId.set(null);
      },
      error: e => { this.errorMsg.set(e?.error?.message ?? 'Failed to deactivate user.'); this.actionId.set(null); }
    });
  }
}
