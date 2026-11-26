import { TestBed } from '@angular/core/testing';
import { Auth } from './auth';

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(Auth);
  });

  it('should be created with logged-out initial state', () => {
    expect(service).toBeTruthy();
    expect(service.isLoggedIn()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });

  it('should log in with seeded demo credentials and persist session', () => {
    const result = service.login('demo@renthub.com', 'Demo@123');
    expect(result.ok).toBe(true);
    expect(service.isLoggedIn()).toBe(true);
    expect(service.currentUser()?.name).toBe('Demo Landlord');
    expect(localStorage.getItem('renthub_current_user')).toContain('demo@renthub.com');
  });

  it('should reject invalid credentials', () => {
    const result = service.login('demo@renthub.com', 'WrongPass');
    expect(result.ok).toBe(false);
    expect(result.error).toBe('Invalid email or password.');
    expect(service.isLoggedIn()).toBe(false);
  });

  it('should register a new user, prevent duplicate emails, and log out cleanly', () => {
    const reg = service.register('Jane Doe', 'jane@renthub.com', 'Secret@1');
    expect(reg.ok).toBe(true);
    expect(service.isLoggedIn()).toBe(true);
    expect(service.currentUser()?.name).toBe('Jane Doe');

    const dup = service.register('Jane Two', 'jane@renthub.com', 'Secret@2');
    expect(dup.ok).toBe(false);

    service.logout();
    expect(service.isLoggedIn()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });
});
