import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FALLBACK_PHOTO } from '../../../core/data/seed-data';
import { Auth } from '../../../core/services/auth';
import { Listing } from '../../../core/services/listing';

@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe],
  selector: 'app-profile',
  templateUrl: './profile.html',
})
export class Profile {
  protected readonly auth = inject(Auth);
  protected readonly listingService = inject(Listing);

  protected deleteListing(id: string): void {
    this.listingService.deleteListing(id);
  }

  protected removeFavorite(id: string): void {
    this.listingService.toggleFavorite(id);
  }

  protected onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.src !== FALLBACK_PHOTO) {
      img.src = FALLBACK_PHOTO;
    }
  }
}
