import { Component, inject, signal, computed } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { QuantityService } from '../../core/services/quantity.service';
import {
  MEASUREMENT_TYPES, UNITS, MeasurementType,
  QuantityMeasurementResponse
} from '../../core/models/quantity.model';

@Component({
  selector: 'app-converter',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './converter.component.html',
  styleUrls: ['./converter.component.css']
})
export class ConverterComponent {
  private fb   = inject(FormBuilder);
  private qSvc = inject(QuantityService);

  measurementTypes = MEASUREMENT_TYPES;
  loading  = signal(false);
  result   = signal<QuantityMeasurementResponse | null>(null);
  errorMsg = signal('');

  form = this.fb.group({
    measurementType: ['Length' as MeasurementType, Validators.required],
    value:           [null as number | null, [Validators.required, Validators.min(0)]],
    fromUnit:        ['', Validators.required],
    targetUnit:      ['', Validators.required],
  });

  get f() { return this.form.controls; }

  get availableUnits(): string[] {
    const t = this.f['measurementType'].value as MeasurementType;
    return UNITS[t] ?? [];
  }

  onTypeChange(): void {
    this.f['fromUnit'].setValue('');
    this.f['targetUnit'].setValue('');
    this.result.set(null);
    this.errorMsg.set('');
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.result.set(null);
    this.errorMsg.set('');

    const { measurementType, value, fromUnit, targetUnit } = this.form.value;

    this.qSvc.convert({
      thisQuantityDTO: {
        value: value!,
        unitName: fromUnit!,
        measurementType: measurementType as MeasurementType
      },
      targetUnit: targetUnit!
    }).subscribe({
      next: res => { this.result.set(res); this.loading.set(false); },
      error: err => {
        this.errorMsg.set(err?.error?.message ?? 'Conversion failed.');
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
