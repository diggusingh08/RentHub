import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { Listing } from '../../../core/services/listing';
import { CreatePost } from './create-post';

describe('CreatePost', () => {
  let component: CreatePost;
  let fixture: ComponentFixture<CreatePost>;
  let router: Router;
  let listingService: Listing;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CreatePost],
      providers: [provideRouter([{ path: 'preview', component: CreatePost }])],
    }).compileComponents();

    const auth = TestBed.inject(Auth);
    auth.login('demo@renthub.com', 'Demo@123');
    router = TestBed.inject(Router);
    listingService = TestBed.inject(Listing);

    fixture = TestBed.createComponent(CreatePost);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and show validation alert when submitted empty', async () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;
    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'Please complete all required fields'
    );
  });

  it('should save draft and navigate to /preview when form is valid', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const internal = component as unknown as {
      postForm: {
        patchValue: (val: Record<string, unknown>) => void;
        controls: { photos: { at: (i: number) => { setValue: (v: string) => void } } };
      };
      toggleAmenity: (a: string) => void;
      onPreviewSubmit: () => void;
    };

    internal.postForm.patchValue({
      propertyType: 'Apartment',
      buildingName: 'Emerald Court',
      isShared: false,
      streetAddress: '123 Main St, City, State',
      squareFeet: 1050,
      numberOfBeds: 2,
      leaseType: 'Long term (6+ months)',
      expectedRent: 1000,
      negotiable: true,
      priceMode: 'Per Month',
      isFurnished: true,
      vegetarianPreference: 'No Preference',
      contactEmail: 'demo@renthub.com',
      contactPhone: '+1 555-010-2030',
      title: 'Spacious 2BHK in Emerald Court',
      description: 'Bright 2-bedroom apartment with balcony, modern kitchen, and parking.',
    });
    internal.postForm.controls.photos.at(0).setValue('https://example.com/a.jpg');
    internal.postForm.controls.photos.at(1).setValue('https://example.com/b.jpg');
    internal.postForm.controls.photos.at(2).setValue('https://example.com/c.jpg');
    internal.toggleAmenity('Swimming Pool');

    internal.onPreviewSubmit();
    await fixture.whenStable();

    expect(listingService.draft()?.title).toBe('Spacious 2BHK in Emerald Court');
    expect(listingService.draft()?.amenities).toContain('Swimming Pool');
    expect(navigateSpy).toHaveBeenCalledWith(['/preview']);
  });
});
