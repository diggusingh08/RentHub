import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FALLBACK_PHOTO } from '../../../core/data/seed-data';
import { CommentItem } from '../../../core/models/apartment.model';
import { Auth } from '../../../core/services/auth';
import { Listing } from '../../../core/services/listing';

@Component({
  imports: [RouterLink, ReactiveFormsModule, CurrencyPipe, DatePipe],
  selector: 'app-listing-detail',
  templateUrl: './listing-detail.html',
})
export class ListingDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly auth = inject(Auth);
  protected readonly listingService = inject(Listing);

  protected readonly apartmentId = signal<string>('');
  protected readonly activePhotoIndex = signal(0);
  protected readonly replyingToId = signal<string | null>(null);
  protected readonly inquiryOpen = signal(false);
  protected readonly inquirySent = signal(false);

  protected readonly apartment = computed(() =>
    this.listingService.apartments().find((a) => a.id === this.apartmentId())
  );

  protected readonly allComments = computed(() =>
    this.listingService.comments().filter((c) => c.apartmentId === this.apartmentId())
  );

  protected readonly topLevelComments = computed(() =>
    this.allComments().filter((c) => !c.parentId)
  );

  protected readonly isOwner = computed(() => {
    const apt = this.apartment();
    const user = this.auth.currentUser();
    return Boolean(apt && user && apt.ownerId === user.id);
  });

  protected readonly commentForm = this.fb.group({
    text: ['', [Validators.required, Validators.minLength(2)]],
  });

  protected readonly replyForm = this.fb.group({
    text: ['', [Validators.required, Validators.minLength(2)]],
  });

  protected readonly inquiryForm = this.fb.group({
    message: [
      'Hi, I am interested in this property and would like to schedule a viewing.',
      [Validators.required, Validators.minLength(10)],
    ],
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.apartmentId.set(params.get('id') ?? '');
      this.activePhotoIndex.set(0);
    });
  }

  protected repliesFor(parentId: string): CommentItem[] {
    return this.allComments().filter((c) => c.parentId === parentId);
  }

  protected selectPhoto(index: number): void {
    this.activePhotoIndex.set(index);
  }

  protected onToggleFavorite(): void {
    const id = this.apartmentId();
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: `/listings/${id}` } });
      return;
    }
    this.listingService.toggleFavorite(id);
  }

  protected toggleInquiry(): void {
    if (this.isOwner()) {
      return;
    }
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/listings/${this.apartmentId()}` },
      });
      return;
    }
    this.inquirySent.set(false);
    this.inquiryOpen.update((v) => !v);
  }

  protected submitInquiry(): void {
    if (this.isOwner()) {
      return;
    }
    if (this.inquiryForm.invalid) {
      this.inquiryForm.markAllAsTouched();
      return;
    }
    const result = this.listingService.sendInquiry(
      this.apartmentId(),
      this.inquiryForm.controls.message.value
    );
    if (result) {
      this.inquirySent.set(true);
      this.inquiryOpen.set(false);
    }
  }

  protected submitComment(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/listings/${this.apartmentId()}` },
      });
      return;
    }
    if (this.commentForm.invalid) {
      this.commentForm.markAllAsTouched();
      return;
    }
    this.listingService.addComment(this.apartmentId(), this.commentForm.controls.text.value);
    this.commentForm.reset({ text: '' });
  }

  protected openReply(commentId: string): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/listings/${this.apartmentId()}` },
      });
      return;
    }
    this.replyingToId.set(this.replyingToId() === commentId ? null : commentId);
    this.replyForm.reset({ text: '' });
  }

  protected submitReply(parentId: string): void {
    if (this.replyForm.invalid) {
      this.replyForm.markAllAsTouched();
      return;
    }
    this.listingService.addComment(this.apartmentId(), this.replyForm.controls.text.value, parentId);
    this.replyForm.reset({ text: '' });
    this.replyingToId.set(null);
  }

  protected deleteListing(): void {
    const id = this.apartmentId();
    if (this.listingService.deleteListing(id)) {
      this.router.navigate(['/profile']);
    }
  }

  protected onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.src !== FALLBACK_PHOTO) {
      img.src = FALLBACK_PHOTO;
    }
  }
}
