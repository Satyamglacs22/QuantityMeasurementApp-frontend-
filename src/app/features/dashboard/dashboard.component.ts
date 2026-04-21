import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { QuantityService } from '../../core/services/quantity.service';
import { AuthService } from '../../core/services/auth.service';
import { OPERATION_TYPES, OperationType } from '../../core/models/quantity.model';

interface OpStat { label: OperationType; count: number; color: string; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  private qSvc = inject(QuantityService);
  auth         = inject(AuthService);

  loading = signal(false);
  stats   = signal<OpStat[]>([]);
  total   = signal(0);

  readonly colors = ['c1', 'c2', 'c3', 'c4', 'c5'];

  readonly quickActions = [
    { label: 'Convert Units',  icon: '⇄', route: '/convert',    desc: 'Convert any unit to another' },
    { label: 'Add / Subtract', icon: '∑', route: '/arithmetic', desc: 'Add or subtract quantities' },
    { label: 'Compare',        icon: '⚖', route: '/arithmetic', desc: 'Compare two quantities' },
    { label: 'View History',   icon: '◷', route: '/history',    desc: 'Browse all past operations' },
  ];

  ngOnInit(): void {
    // If not logged in, show all zeros immediately — no API call needed
    if (!this.auth.isLoggedIn()) {
      const zeros = OPERATION_TYPES.map((op, i) => ({
        label: op,
        count: 0,
        color: this.colors[i % this.colors.length]
      }));
      this.stats.set(zeros);
      this.total.set(0);
      this.loading.set(false);
      return;
    }

    // Logged in — fetch real counts for this user
    this.loading.set(true);
    const requests = OPERATION_TYPES.map(op => this.qSvc.getOperationCount(op));
    forkJoin(requests).subscribe({
      next: counts => {
        const s = OPERATION_TYPES.map((op, i) => ({
          label: op,
          count: counts[i],
          color: this.colors[i % this.colors.length]
        }));
        this.stats.set(s);
        this.total.set(counts.reduce((a, b) => a + b, 0));
        this.loading.set(false);
      },
      error: () => {
        // On error, fall back to zeros rather than breaking the page
        const zeros = OPERATION_TYPES.map((op, i) => ({
          label: op,
          count: 0,
          color: this.colors[i % this.colors.length]
        }));
        this.stats.set(zeros);
        this.total.set(0);
        this.loading.set(false);
      }
    });
  }
}