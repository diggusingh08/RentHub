import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FALLBACK_PHOTO } from '../../../core/data/seed-data';
import { Listing } from '../../../core/services/listing';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-preview-post',
  templateUrl: './preview-post.html',
})
export class PreviewPost implements OnInit {
  protected readonly listingService = inject(Listing);
  private readonly router = inject(Router);

  protected readonly draft = this.listingService.draft;

  ngOnInit(): void {
    if (!this.draft()) {
      this.router.navigate(['/create']);
    }
  }

  protected backToEdit(): void {
    const current = this.draft();
    if (current?.editingId) {
      this.router.navigate(['/edit', current.editingId]);
    } else {
      this.router.navigate(['/create']);
    }
  }

  protected submitListing(): void {
    const saved = this.listingService.submitDraft();
    if (saved) {
      this.router.navigate(['/listings', saved.id]);
    }
  }

  protected onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.src !== FALLBACK_PHOTO) {
      img.src = FALLBACK_PHOTO;
    }
  }
}
