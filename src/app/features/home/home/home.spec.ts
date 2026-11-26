import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and render Featured Listings and All Listings sections', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Featured Listings');
    expect(el.textContent).toContain('All Listings');
  });

  it('should advance featured carousel when clicking next arrow', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const initialText = el.querySelector('aside h3')?.textContent;
    const nextBtn = el.querySelector('button[aria-label="Next featured listing"]') as HTMLButtonElement;
    nextBtn.click();
    await fixture.whenStable();
    const updatedText = el.querySelector('aside h3')?.textContent;
    expect(updatedText).not.toBe(initialText);
  });

  it('should filter listings when search input changes', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('#search-input') as HTMLInputElement;
    input.value = 'Seattle';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const cards = el.querySelectorAll('article');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('Waterfront 3-Bedroom Luxury Condo');
    expect(cards[0].textContent).toContain('Seattle, WA');
  });
});
