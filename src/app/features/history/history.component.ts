import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuantityService } from '../../core/services/quantity.service';
import {
  QuantityMeasurementResponse,
  OPERATION_TYPES, MEASUREMENT_TYPES
} from '../../core/models/quantity.model';

type FilterMode = 'operation' | 'type' | 'errors';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css']
})
export class HistoryComponent implements OnInit {
  private qSvc = inject(QuantityService);

  loading    = signal(false);
  records    = signal<QuantityMeasurementResponse[]>([]);
  errorMsg   = signal('');

  filterMode = signal<FilterMode>('operation');

  // FIX: These must be plain properties, not signals, because [(ngModel)] performs
  // direct property assignment. Using a signal here caused [(ngModel)] to overwrite
  // the signal function reference with a string instead of calling .set(), so
  // dropdown selections had no effect on filtering.
  selectedOp   = 'Add';
  selectedType = 'Length';

  operationTypes   = [...OPERATION_TYPES];
  measurementTypes = [...MEASUREMENT_TYPES];

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.records.set([]);
    this.errorMsg.set('');

    const obs$ = (() => {
      switch (this.filterMode()) {
        case 'operation': return this.qSvc.getHistoryByOperation(this.selectedOp);
        case 'type':      return this.qSvc.getHistoryByType(this.selectedType);
        case 'errors':    return this.qSvc.getErrorHistory();
      }
    })();

    obs$.subscribe({
      next: data => { this.records.set(data); this.loading.set(false); },
      error: err  => { this.errorMsg.set(err?.error?.message ?? 'Failed to load history.'); this.loading.set(false); }
    });
  }

  setMode(m: FilterMode): void {
    this.filterMode.set(m);
    this.fetch();
  }

  onFilterChange(): void {
    this.fetch();
  }
}