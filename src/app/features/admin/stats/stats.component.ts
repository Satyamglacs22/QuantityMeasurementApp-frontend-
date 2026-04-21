import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { AdminService } from '../../../core/services/admin.service';
import { QuantityService } from '../../../core/services/quantity.service';
import { UserStatistics } from '../../../core/models/admin.model';
import { OPERATION_TYPES, OperationType } from '../../../core/models/quantity.model';

interface OpCount { label: OperationType; count: number; }

@Component({
  selector: 'app-admin-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.css']
})
export class StatsComponent implements OnInit {
  private adminSvc = inject(AdminService);
  private qSvc     = inject(QuantityService);

  loading    = signal(true);
  userStats  = signal<UserStatistics | null>(null);
  opCounts   = signal<OpCount[]>([]);
  totalOps   = signal(0);
  errorMsg   = signal('');

  ngOnInit(): void {
    const opRequests = OPERATION_TYPES.map(op => this.qSvc.getOperationCount(op));

    forkJoin([
      this.adminSvc.getStatistics(),
      ...opRequests
    ]).subscribe({
      next: ([userStat, ...counts]) => {
        this.userStats.set(userStat as UserStatistics);
        const opData = OPERATION_TYPES.map((op, i) => ({ label: op, count: counts[i] as number }));
        this.opCounts.set(opData);
        this.totalOps.set((counts as number[]).reduce((a, b) => a + b, 0));
        this.loading.set(false);
      },
      error: e => {
        this.errorMsg.set(e?.error?.message ?? 'Failed to load statistics.');
        this.loading.set(false);
      }
    });
  }

  maxCount(): number {
    const counts = this.opCounts().map(o => o.count);
    return Math.max(...counts, 1);
  }

  barWidth(count: number): string {
    return `${Math.round((count / this.maxCount()) * 100)}%`;
  }
}
