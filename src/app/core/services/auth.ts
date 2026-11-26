import { computed, Service, signal } from '@angular/core';
import { SEED_USERS } from '../data/seed-data';
import { User } from '../models/apartment.model';

const USERS_KEY = 'renthub_users';
const CURRENT_USER_KEY = 'renthub_current_user';

export interface AuthResult {
  ok: boolean;
  error?: string;
}

@Service()
export class Auth {
  private readonly _users = signal<User[]>(this.loadUsers());
  private readonly _currentUser = signal<User | null>(this.loadCurrentUser());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this._currentUser() !== null);

  login(email: string, password: string): AuthResult {
    const normalized = email.trim().toLowerCase();
    const user = this._users().find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!user) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    this.setCurrentUser(user);
    return { ok: true };
  }

  register(name: string, email: string, password: string): AuthResult {
    const normalized = email.trim().toLowerCase();
    if (this._users().some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalized,
      password,
    };
    const updated = [...this._users(), newUser];
    this._users.set(updated);
    this.saveJson(USERS_KEY, updated);
    this.setCurrentUser(newUser);
    return { ok: true };
  }

  logout(): void {
    this._currentUser.set(null);
    this.removeKey(CURRENT_USER_KEY);
  }

  private setCurrentUser(user: User): void {
    this._currentUser.set(user);
    this.saveJson(CURRENT_USER_KEY, user);
  }

  private loadUsers(): User[] {
    const stored = this.readJson<User[]>(USERS_KEY);
    if (stored && stored.length > 0) {
      return stored;
    }
    this.saveJson(USERS_KEY, SEED_USERS);
    return [...SEED_USERS];
  }

  private loadCurrentUser(): User | null {
    return this.readJson<User>(CURRENT_USER_KEY);
  }

  private readJson<T>(key: string): T | null {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private saveJson(key: string, value: unknown): void {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in constrained environments
    }
  }

  private removeKey(key: string): void {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}
