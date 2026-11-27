import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Auth } from '../../../core/services/auth';
import { ListingDetail } from './listing-detail';

describe('ListingDetail', () => {
  let component: ListingDetail;
  let fixture: ComponentFixture<ListingDetail>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ListingDetail],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: 'apt-1' })) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ListingDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and display listing details and Comments section', () => {
    expect(component).toBeTruthy();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Skyline Crest');
    expect(text).toContain('Comments');
    expect(text).toContain('Send Inquiry');
  });

  it('should hide Send Inquiry when the logged-in user owns the listing', async () => {
    const auth = TestBed.inject(Auth);
    auth.login('demo@renthub.com', 'Demo@123');
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).not.toContain('Send Inquiry');
    expect(text).toContain('Your Listing');
  });
});
