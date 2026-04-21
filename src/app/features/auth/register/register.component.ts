import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const pw  = control.get('password')?.value;
  const cpw = control.get('confirmPassword')?.value;
  return pw && cpw && pw !== cpw ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);

  loading    = signal(false);
  errorMsg   = signal('');
  successMsg = signal('');

  form = this.fb.group({
    firstName:       ['', [Validators.required, Validators.maxLength(50)]],
    lastName:        ['', [Validators.required, Validators.maxLength(50)]],
    username:        ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email:           ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: passwordMatchValidator });

  get f() { return this.form.controls; }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.errorMsg.set('');

    this.auth.register(this.form.value as any).subscribe({
      next: res => {
        this.loading.set(false);
        // FIX: Navigation is handled inside auth.service.ts tap() on success.
        // Only handle the failure case here to show the error message.
        if (!res.success) this.errorMsg.set(res.message);
      },
      error: err => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message ?? 'Registration failed. Please try again.');
      }
    });
  }
}