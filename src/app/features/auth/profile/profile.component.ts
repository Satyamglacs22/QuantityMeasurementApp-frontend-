import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { UserInfo } from '../../../core/models/auth.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  auth    = inject(AuthService);
  profile = signal<UserInfo | null>(null);
  loading = signal(true);
  error   = signal('');

  get initials(): string {
    const u = this.profile();
    if (!u) return '?';
    return `${u.firstName?.[0] ?? ''}${u.lastName?.[0] ?? ''}`.toUpperCase() || u.username[0].toUpperCase();
  }

  ngOnInit(): void {
    this.auth.getProfile().subscribe({
      next: u  => { this.profile.set(u); this.loading.set(false); },
      error: e => { this.error.set(e?.error?.message ?? 'Failed to load profile.'); this.loading.set(false); }
    });
  }
}
