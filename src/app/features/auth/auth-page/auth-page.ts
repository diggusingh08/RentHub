import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-auth-page',
  templateUrl: './auth-page.html',
})
export class AuthPage implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly loginError = signal<string | null>(null);
  protected readonly registerError = signal<string | null>(null);
  protected readonly loginSubmitted = signal(false);
  protected readonly registerSubmitted = signal(false);
  protected readonly activeTab = signal<'login' | 'register'>('login');

  protected readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  private returnUrl = '/';

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
    if (this.router.url.startsWith('/register')) {
      this.activeTab.set('register');
    }
    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl(this.returnUrl);
    }
  }

  protected fillDemoCredentials(): void {
    this.loginForm.setValue({
      email: 'demo@renthub.com',
      password: 'Demo@123',
    });
    this.loginError.set(null);
  }

  protected onLoginSubmit(): void {
    this.loginSubmitted.set(true);
    this.loginError.set(null);
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();
    const result = this.auth.login(email, password);
    if (!result.ok) {
      this.loginError.set(result.error ?? 'Login failed.');
      return;
    }
    this.router.navigateByUrl(this.returnUrl);
  }

  protected onRegisterSubmit(): void {
    this.registerSubmitted.set(true);
    this.registerError.set(null);
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.registerForm.getRawValue();
    const result = this.auth.register(name, email, password);
    if (!result.ok) {
      this.registerError.set(result.error ?? 'Registration failed.');
      return;
    }
    this.router.navigateByUrl(this.returnUrl);
  }
}
