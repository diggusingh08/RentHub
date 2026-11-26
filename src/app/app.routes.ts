import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    title: 'RentHub — Find Your Next Apartment',
    loadComponent: () =>
      import('./features/home/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    title: 'RentHub — Login',
    loadComponent: () =>
      import('./features/auth/auth-page/auth-page').then((m) => m.AuthPage),
  },
  {
    path: 'register',
    title: 'RentHub — Register',
    loadComponent: () =>
      import('./features/auth/auth-page/auth-page').then((m) => m.AuthPage),
  },
  {
    path: 'listings/:id',
    title: 'RentHub — Property Details',
    loadComponent: () =>
      import('./features/listing-detail/listing-detail/listing-detail').then(
        (m) => m.ListingDetail
      ),
  },
  {
    path: 'create',
    title: 'RentHub — Create New Post',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/create-post/create-post/create-post').then(
        (m) => m.CreatePost
      ),
  },
  {
    path: 'edit/:id',
    title: 'RentHub — Edit Listing',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/create-post/create-post/create-post').then(
        (m) => m.CreatePost
      ),
  },
  {
    path: 'preview',
    title: 'RentHub — Preview and Submit',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/preview-post/preview-post/preview-post').then(
        (m) => m.PreviewPost
      ),
  },
  {
    path: 'profile',
    title: 'RentHub — My Profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile/profile').then((m) => m.Profile),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
