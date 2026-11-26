import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Auth } from './core/services/auth';
import { CreatePost } from './features/create-post/create-post/create-post';

describe('App Routes & AuthGuard Configuration', () => {
  let harness: RouterTestingHarness;
  let auth: Auth;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
    auth = TestBed.inject(Auth);
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  it('should redirect unauthenticated users from /create to /login with returnUrl', async () => {
    await harness.navigateByUrl('/create');
    await harness.fixture.whenStable();
    expect(router.url).toContain('/login');
    expect(router.url).toContain('returnUrl=%2Fcreate');
  });

  it('should redirect unauthenticated users from /profile to /login', async () => {
    await harness.navigateByUrl('/profile');
    await harness.fixture.whenStable();
    expect(router.url).toContain('/login');
  });

  it('should allow authenticated users to access /create', async () => {
    auth.login('demo@renthub.com', 'Demo@123');
    const instance = await harness.navigateByUrl('/create', CreatePost);
    await harness.fixture.whenStable();
    expect(instance).toBeInstanceOf(CreatePost);
    expect(router.url).toBe('/create');
  });
});
