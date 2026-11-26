import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Listing } from '../../../core/services/listing';
import { PreviewPost } from './preview-post';

describe('PreviewPost', () => {
  let component: PreviewPost;
  let fixture: ComponentFixture<PreviewPost>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PreviewPost],
      providers: [provideRouter([{ path: 'create', component: PreviewPost }])],
    }).compileComponents();

    const listing = TestBed.inject(Listing);
    listing.setDraft({
      propertyType: 'Apartment',
      buildingName: 'Test Plaza',
      isShared: false,
      streetAddress: '123 Main St, City, State',
      squareFeet: 950,
      numberOfBeds: 2,
      leaseType: 'Long term (6+ months)',
      expectedRent: 1000,
      negotiable: false,
      priceMode: 'Per Month',
      isFurnished: true,
      vegetarianPreference: 'No Preference',
      amenities: ['Swimming Pool', 'Car Park'],
      contactEmail: 'demo@renthub.com',
      contactPhone: '555-0199',
      photos: ['https://example.com/1.jpg', 'https://example.com/2.jpg', 'https://example.com/3.jpg'],
      title: 'Test Preview Apartment',
      description: 'Preview description text with sufficient details.',
    });

    fixture = TestBed.createComponent(PreviewPost);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and display Preview and Submit details', () => {
    expect(component).toBeTruthy();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Preview and Submit');
    expect(text).toContain('123 Main St, City, State');
    expect(text).toContain('Swimming Pool');
  });
});
