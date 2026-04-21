import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { QuantityService } from '../../core/services/quantity.service';
import {
  MEASUREMENT_TYPES, UNITS, MeasurementType,
  QuantityMeasurementResponse
} from '../../core/models/quantity.model';

type Tab = 'add' | 'subtract' | 'divide' | 'compare';

@Component({
  selector: 'app-arithmetic',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './arithmetic.component.html',
  styleUrls: ['./arithmetic.component.css']
})
export class ArithmeticComponent {
  private fb   = inject(FormBuilder);
  private qSvc = inject(QuantityService);

  measurementTypes = MEASUREMENT_TYPES;
  activeTab = signal<Tab>('add');
  loading   = signal(false);
  result    = signal<QuantityMeasurementResponse | null>(null);
  errorMsg  = signal('');

  tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'add',      label: 'Add',      icon: '+' },
    { id: 'subtract', label: 'Subtract', icon: '−' },
    { id: 'divide',   label: 'Divide',   icon: '÷' },
    { id: 'compare',  label: 'Compare',  icon: '⚖' },
  ];

  form = this.fb.group({
    measurementType: ['Length' as MeasurementType, Validators.required],
    // Quantity A
    valueA:    [null as number | null, [Validators.required, Validators.min(0)]],
    unitA:     ['', Validators.required],
    // Quantity B
    valueB:    [null as number | null, [Validators.required, Validators.min(0)]],
    unitB:     ['', Validators.required],
    // Target unit (for add/subtract only)
    targetUnit:[''],
  });

  get f() { return this.form.controls; }
  get tab() { return this.activeTab(); }
  get needsTarget(): boolean { return this.tab === 'add' || this.tab === 'subtract'; }

  activeTabIcon(): string {
    return this.tabs.find(t => t.id === this.activeTab())?.icon ?? '';
  }

  get availableUnits(): string[] {
    const t = this.f['measurementType'].value as MeasurementType;
    return UNITS[t] ?? [];
  }

  setTab(t: Tab): void {
    this.activeTab.set(t);
    this.result.set(null);
    this.errorMsg.set('');
    // targetUnit required only for add/subtract
    const tv = this.f['targetUnit'];
    if (t === 'add' || t === 'subtract') tv.setValidators([Validators.required]);
    else tv.clearValidators();
    tv.updateValueAndValidity();
  }

  onTypeChange(): void {
    this.f['unitA'].setValue('');
    this.f['unitB'].setValue('');
    this.f['targetUnit'].setValue('');
    this.result.set(null);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.result.set(null);
    this.errorMsg.set('');

    const { measurementType, valueA, unitA, valueB, unitB, targetUnit } = this.form.value;
    const mt = measurementType as MeasurementType;

    const thisQ = { value: valueA!, unitName: unitA!, measurementType: mt };
    const thatQ = { value: valueB!, unitName: unitB!, measurementType: mt };

    const obs$ = (() => {
      switch (this.tab) {
        case 'add':      return this.qSvc.add({ thisQuantityDTO: thisQ, thatQuantityDTO: thatQ, targetUnit: targetUnit! });
        case 'subtract': return this.qSvc.subtract({ thisQuantityDTO: thisQ, thatQuantityDTO: thatQ, targetUnit: targetUnit! });
        case 'divide':   return this.qSvc.divide({ thisQuantityDTO: thisQ, thatQuantityDTO: thatQ });
        case 'compare':  return this.qSvc.compare({ thisQuantityDTO: thisQ, thatQuantityDTO: thatQ });
      }
    })();

    obs$.subscribe({
      next: res => { this.result.set(res); this.loading.set(false); },
      error: err => {
        this.errorMsg.set(err?.error?.message ?? 'Operation failed.');
        this.loading.set(false);
      }
    });
  }

  reset(): void {
    this.form.reset({ measurementType: 'Length' });
    this.result.set(null);
    this.errorMsg.set('');
  }
}