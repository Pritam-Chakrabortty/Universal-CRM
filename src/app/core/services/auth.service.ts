import { Injectable, computed, signal } from '@angular/core';
import type { User } from '../models/auth.models';

const MOCK_OTP = '246810';
const AUTH_KEY = 'wedflow.auth.user';

/**
 * Mock authentication service.
 *
 * Simulates the real auth backend: credential checks, OTP delivery and
 * session persistence in sessionStorage. Replace with HTTP calls later —
 * the public API stays the same.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSignal = signal<User | null>(this.loadUser());

  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);
  readonly requiresOnboarding = computed(() => {
    const u = this.userSignal();
    return u !== null && !u.onboardingComplete;
  });

  /** Email that a password-reset / verification OTP was "sent" to. */
  private pendingEmail = signal<string | null>(null);
  readonly pendingEmailForOtp = this.pendingEmail.asReadonly();

  /** Fixed demo OTP — surfaced in the UI hint for testing. */
  readonly demoOtp = MOCK_OTP;

  private loadUser(): User | null {
    try {
      const raw = sessionStorage.getItem(AUTH_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  private persist(user: User | null): void {
    this.userSignal.set(user);
    if (user) sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(AUTH_KEY);
  }

  private delay(ms = 700): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async login(email: string, password: string): Promise<User> {
    await this.delay();
    if (!email || password.length < 8) {
      throw new Error('Invalid email or password.');
    }
    const user: User = {
      id: 'usr_demo',
      name: email.split('@')[0].replace(/[._-]/g, ' '),
      email,
      onboardingComplete: true,
    };
    this.persist(user);
    return user;
  }

  async register(name: string, email: string, password: string): Promise<void> {
    await this.delay(900);
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }
    this.pendingEmail.set(email);
  }

  /** Sends (mock) OTP for registration or password reset. */
  async requestOtp(email: string, purpose: 'verify' | 'reset'): Promise<void> {
    await this.delay(800);
    this.pendingEmail.set(email);
    void purpose;
  }

  async verifyOtp(code: string): Promise<User> {
    await this.delay(800);
    if (code !== MOCK_OTP) {
      throw new Error('That code is incorrect. Try again.');
    }
    const email = this.pendingEmail() ?? 'demo@wedflow.app';
    const user: User = {
      id: 'usr_' + Math.random().toString(36).slice(2, 8),
      name: email.split('@')[0].replace(/[._-]/g, ' '),
      email,
      onboardingComplete: false,
    };
    this.persist(user);
    this.pendingEmail.set(null);
    return user;
  }

  /** Marks onboarding finished once the wizard completes. */
  completeOnboarding(): void {
    const u = this.userSignal();
    if (u) this.persist({ ...u, onboardingComplete: true });
  }

  logout(): void {
    this.persist(null);
  }
}
