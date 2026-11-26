import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FALLBACK_PHOTO } from '../../../core/data/seed-data';
import { ALL_AMENITIES, SortOption } from '../../../core/models/apartment.model';
import { Auth } from '../../../core/services/auth';
import { Listing } from '../../../core/services/listing';

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {
  protected readonly listingService = inject(Listing);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly allAmenities = ALL_AMENITIES;
  protected readonly pageSize = 6;

  protected readonly activeSlideIndex = signal(0);
  protected readonly searchQuery = signal('');
  protected readonly minPrice = signal<number | null>(null);
  protected readonly maxPrice = signal<number | null>(null);
  protected readonly selectedAmenities = signal<string[]>([]);
  protected readonly sortBy = signal<SortOption>('newest');
  protected readonly currentPage = signal(1);
  protected readonly showAmenitiesFilter = signal(false);

  protected readonly featuredList = this.listingService.featuredApartments;

  protected readonly activeFeatured = computed(() => {
    const items = this.featuredList();
    if (items.length === 0) return null;
    const idx = ((this.activeSlideIndex() % items.length) + items.length) % items.length;
    return items[idx];
  });

  protected readonly filteredApartments = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const min = this.minPrice();
    const max = this.maxPrice();
    const amenities = this.selectedAmenities();
    const sort = this.sortBy();

    const filtered = this.listingService.apartments().filter((apt) => {
      if (query) {
        const haystack = `${apt.title} ${apt.streetAddress} ${apt.buildingName} ${apt.propertyType} ${apt.description}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (min !== null && apt.expectedRent < min) return false;
      if (max !== null && apt.expectedRent > max) return false;
      if (amenities.length > 0 && !amenities.every((a) => apt.amenities.includes(a))) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.expectedRent - b.expectedRent;
      if (sort === 'price-desc') return b.expectedRent - a.expectedRent;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredApartments().length / this.pageSize))
  );

  protected readonly safeCurrentPage = computed(() =>
    Math.min(this.currentPage(), this.totalPages())
  );

  protected readonly paginatedApartments = computed(() => {
    const page = this.safeCurrentPage();
    const start = (page - 1) * this.pageSize;
    return this.filteredApartments().slice(start, start + this.pageSize);
  });

  protected readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
  );

  protected prevSlide(): void {
    const len = this.featuredList().length;
    if (len === 0) return;
    this.activeSlideIndex.update((i) => (i - 1 + len) % len);
  }

  protected nextSlide(): void {
    const len = this.featuredList().length;
    if (len === 0) return;
    this.activeSlideIndex.update((i) => (i + 1) % len);
  }

  protected goToSlide(index: number): void {
    this.activeSlideIndex.set(index);
  }

  protected onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.currentPage.set(1);
  }

  protected onMinPriceChange(value: string): void {
    const num = value.trim() === '' ? null : Number(value);
    this.minPrice.set(num !== null && !Number.isNaN(num) ? num : null);
    this.currentPage.set(1);
  }

  protected onMaxPriceChange(value: string): void {
    const num = value.trim() === '' ? null : Number(value);
    this.maxPrice.set(num !== null && !Number.isNaN(num) ? num : null);
    this.currentPage.set(1);
  }

  protected onSortChange(value: string): void {
    this.sortBy.set(value as SortOption);
    this.currentPage.set(1);
  }

  protected toggleAmenityFilter(amenity: string): void {
    this.selectedAmenities.update((list) =>
      list.includes(amenity) ? list.filter((a) => a !== amenity) : [...list, amenity]
    );
    this.currentPage.set(1);
  }

  protected clearFilters(): void {
    this.searchQuery.set('');
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.selectedAmenities.set([]);
    this.sortBy.set('newest');
    this.currentPage.set(1);
  }

  protected setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  protected onToggleFavorite(apartmentId: string): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/' } });
      return;
    }
    this.listingService.toggleFavorite(apartmentId);
  }

  protected onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.src !== FALLBACK_PHOTO) {
      img.src = FALLBACK_PHOTO;
    }
  }
}
