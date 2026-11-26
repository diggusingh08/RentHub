import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FALLBACK_PHOTO } from '../../../core/data/seed-data';
import {
  AMENITY_COLUMNS,
  ApartmentDraft,
  LEASE_TYPES,
  LeaseType,
  PRICE_MODES,
  PriceMode,
  PROPERTY_TYPES,
  PropertyType,
  VEGETARIAN_PREFERENCES,
  VegetarianPreference,
} from '../../../core/models/apartment.model';
import { Auth } from '../../../core/services/auth';
import { Listing } from '../../../core/services/listing';

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1000&q=80',
];

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-post',
  templateUrl: './create-post.html',
})
export class CreatePost implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly listingService = inject(Listing);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly propertyTypes = PROPERTY_TYPES;
  protected readonly leaseTypes = LEASE_TYPES;
  protected readonly priceModes = PRICE_MODES;
  protected readonly vegetarianPreferences = VEGETARIAN_PREFERENCES;
  protected readonly amenityColumns = AMENITY_COLUMNS;

  protected readonly submitted = signal(false);
  protected readonly editingId = signal<string | undefined>(undefined);
  protected readonly selectedAmenities = signal<string[]>([]);

  protected readonly postForm = this.fb.group({
    propertyType: ['' as PropertyType | '', Validators.required],
    buildingName: ['', [Validators.required, Validators.minLength(2)]],
    isShared: [null as boolean | null, Validators.required],
    streetAddress: ['', [Validators.required, Validators.minLength(5)]],
    squareFeet: [null as number | null, [Validators.required, Validators.min(100), Validators.max(50000)]],
    numberOfBeds: [null as number | null, [Validators.required, Validators.min(1), Validators.max(20)]],
    leaseType: ['' as LeaseType | '', Validators.required],
    expectedRent: [null as number | null, [Validators.required, Validators.min(50), Validators.max(100000)]],
    negotiable: [false],
    priceMode: ['Per Month' as PriceMode, Validators.required],
    isFurnished: [null as boolean | null, Validators.required],
    vegetarianPreference: ['No Preference' as VegetarianPreference, Validators.required],
    contactEmail: [
      this.auth.currentUser()?.email ?? '',
      [Validators.required, Validators.email],
    ],
    contactPhone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s()]{7,20}$/)]],
    photos: this.fb.array<FormControl<string>>([
      this.fb.control('', Validators.required),
      this.fb.control('', Validators.required),
      this.fb.control('', Validators.required),
    ]),
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(120)]],
    description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(1400)]],
  });

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id');
    const draft = this.listingService.draft();

    // Restore draft if returning from Preview or matching the same edit target
    if (draft && (!routeId || draft.editingId === routeId)) {
      this.patchFromDraft(draft);
      this.editingId.set(draft.editingId);
      return;
    }

    if (routeId) {
      const existing = this.listingService.getById(routeId);
      const user = this.auth.currentUser();
      if (!existing || existing.ownerId !== user?.id) {
        this.router.navigate(['/']);
        return;
      }
      this.editingId.set(existing.id);
      this.patchFromDraft({
        ...existing,
        editingId: existing.id,
      });
    }
  }

  protected get photoControls(): FormControl<string>[] {
    return this.postForm.controls.photos.controls;
  }

  protected get descriptionLength(): number {
    return this.postForm.controls.description.value.length;
  }

  protected isAmenityChecked(amenity: string): boolean {
    return this.selectedAmenities().includes(amenity);
  }

  protected toggleAmenity(amenity: string): void {
    this.selectedAmenities.update((list) =>
      list.includes(amenity) ? list.filter((a) => a !== amenity) : [...list, amenity]
    );
  }

  protected addPhotoField(): void {
    this.postForm.controls.photos.push(this.fb.control('', Validators.required));
  }

  protected removePhotoField(index: number): void {
    if (this.photoControls.length > 3) {
      this.postForm.controls.photos.removeAt(index);
    }
  }

  protected fillSamplePhotos(): void {
    this.photoControls.forEach((ctrl, idx) => {
      ctrl.setValue(SAMPLE_PHOTOS[idx % SAMPLE_PHOTOS.length]);
    });
  }

  protected onFileSelected(event: Event, index: number): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.photoControls[index]?.setValue(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  protected onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.src !== FALLBACK_PHOTO) {
      img.src = FALLBACK_PHOTO;
    }
  }

  protected onPreviewSubmit(): void {
    this.submitted.set(true);
    if (this.postForm.invalid) {
      this.postForm.markAllAsTouched();
      return;
    }

    const raw = this.postForm.getRawValue();
    const draft: ApartmentDraft = {
      editingId: this.editingId(),
      propertyType: raw.propertyType as PropertyType,
      buildingName: raw.buildingName.trim(),
      isShared: Boolean(raw.isShared),
      streetAddress: raw.streetAddress.trim(),
      squareFeet: Number(raw.squareFeet),
      numberOfBeds: Number(raw.numberOfBeds),
      leaseType: raw.leaseType as LeaseType,
      expectedRent: Number(raw.expectedRent),
      negotiable: raw.negotiable,
      priceMode: raw.priceMode,
      isFurnished: Boolean(raw.isFurnished),
      vegetarianPreference: raw.vegetarianPreference,
      amenities: [...this.selectedAmenities()],
      contactEmail: raw.contactEmail.trim(),
      contactPhone: raw.contactPhone.trim(),
      photos: raw.photos.map((p) => p.trim()).filter(Boolean),
      title: raw.title.trim(),
      description: raw.description.trim(),
    };

    this.listingService.setDraft(draft);
    this.router.navigate(['/preview']);
  }

  private patchFromDraft(draft: ApartmentDraft): void {
    const photosArray = this.postForm.controls.photos;
    while (photosArray.length > 0) {
      photosArray.removeAt(0);
    }
    const photos = draft.photos.length >= 3 ? draft.photos : [...draft.photos, ...Array(3 - draft.photos.length).fill('')];
    for (const url of photos) {
      photosArray.push(this.fb.control(url, Validators.required));
    }

    this.postForm.patchValue({
      propertyType: draft.propertyType,
      buildingName: draft.buildingName,
      isShared: draft.isShared,
      streetAddress: draft.streetAddress,
      squareFeet: draft.squareFeet,
      numberOfBeds: draft.numberOfBeds,
      leaseType: draft.leaseType,
      expectedRent: draft.expectedRent,
      negotiable: draft.negotiable,
      priceMode: draft.priceMode,
      isFurnished: draft.isFurnished,
      vegetarianPreference: draft.vegetarianPreference,
      contactEmail: draft.contactEmail,
      contactPhone: draft.contactPhone,
      title: draft.title,
      description: draft.description,
    });
    this.selectedAmenities.set([...draft.amenities]);
  }
}
