import { TestBed } from '@angular/core/testing';
import { Auth } from './auth';
import { Listing } from './listing';

describe('Listing', () => {
  let listing: Listing;
  let auth: Auth;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(Auth);
    listing = TestBed.inject(Listing);
  });

  it('should initialize with seeded apartments and comments', () => {
    expect(listing.apartments().length).toBeGreaterThanOrEqual(9);
    expect(listing.featuredApartments().length).toBeGreaterThanOrEqual(3);
    expect(listing.getCommentsForListing('apt-1').length).toBeGreaterThanOrEqual(2);
  });

  it('should toggle favorites only when authenticated', () => {
    expect(listing.toggleFavorite('apt-1')).toBe(false);

    auth.login('demo@renthub.com', 'Demo@123');
    expect(listing.toggleFavorite('apt-1')).toBe(true);
    expect(listing.isFavorite('apt-1')).toBe(true);

    listing.toggleFavorite('apt-1');
    expect(listing.isFavorite('apt-1')).toBe(false);
  });

  it('should create, update, and delete a listing via draft preview flow', () => {
    auth.login('demo@renthub.com', 'Demo@123');
    const initialCount = listing.apartments().length;

    listing.setDraft({
      propertyType: 'Apartment',
      buildingName: 'Test Tower',
      isShared: false,
      streetAddress: '999 Unit Test Way, Austin, TX',
      squareFeet: 900,
      numberOfBeds: 2,
      leaseType: 'Long term (6+ months)',
      expectedRent: 1500,
      negotiable: true,
      priceMode: 'Per Month',
      isFurnished: true,
      vegetarianPreference: 'No Preference',
      amenities: ['Swimming Pool', 'Car Park'],
      contactEmail: 'demo@renthub.com',
      contactPhone: '555-123-4567',
      photos: ['https://example.com/1.jpg', 'https://example.com/2.jpg', 'https://example.com/3.jpg'],
      title: 'Test Tower Sunny 2BHK',
      description: 'A clean test apartment description with more than twenty characters.',
    });

    const created = listing.submitDraft();
    expect(created).not.toBeNull();
    expect(listing.apartments().length).toBe(initialCount + 1);
    expect(listing.draft()).toBeNull();

    listing.setDraft({
      ...created!,
      editingId: created!.id,
      expectedRent: 1650,
    });
    const updated = listing.submitDraft();
    expect(updated?.expectedRent).toBe(1650);

    expect(listing.deleteListing(created!.id)).toBe(true);
    expect(listing.apartments().length).toBe(initialCount);
  });

  it('should add comments, nested replies, and prevent inquiring on own listing', () => {
    auth.login('demo@renthub.com', 'Demo@123');
    const comment = listing.addComment('apt-1', 'Is there EV charging?');
    expect(comment).not.toBeNull();

    const reply = listing.addComment('apt-1', 'Yes, Level 2 chargers in B1.', comment!.id);
    expect(reply?.parentId).toBe(comment!.id);

    // apt-1 belongs to demo@renthub.com -> self-inquiry must be blocked
    const selfInquiry = listing.sendInquiry('apt-1', 'Trying to inquire on my own listing.');
    expect(selfInquiry).toBeNull();

    // apt-2 belongs to alex@renthub.com -> inquiry should succeed
    const inquiry = listing.sendInquiry('apt-2', 'Looking to tour this Saturday morning.');
    expect(inquiry).not.toBeNull();
    expect(listing.currentUserInquiries().length).toBe(1);
  });
});
