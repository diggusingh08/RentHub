import { computed, inject, Service, signal } from '@angular/core';
import { SEED_APARTMENTS, SEED_COMMENTS } from '../data/seed-data';
import {
  Apartment,
  ApartmentDraft,
  CommentItem,
  Inquiry,
} from '../models/apartment.model';
import { Auth } from './auth';

const APARTMENTS_KEY = 'renthub_apartments';
const COMMENTS_KEY = 'renthub_comments';
const FAVORITES_KEY = 'renthub_favorites';
const INQUIRIES_KEY = 'renthub_inquiries';
const DRAFT_KEY = 'renthub_draft';

@Service()
export class Listing {
  private readonly auth = inject(Auth);

  private readonly _apartments = signal<Apartment[]>(this.loadApartments());
  private readonly _comments = signal<CommentItem[]>(this.loadComments());
  private readonly _favoritesMap = signal<Record<string, string[]>>(
    this.readJson<Record<string, string[]>>(FAVORITES_KEY) ?? {}
  );
  private readonly _inquiries = signal<Inquiry[]>(
    this.readJson<Inquiry[]>(INQUIRIES_KEY) ?? []
  );
  private readonly _draft = signal<ApartmentDraft | null>(
    this.readJson<ApartmentDraft>(DRAFT_KEY)
  );

  readonly apartments = this._apartments.asReadonly();
  readonly featuredApartments = computed(() => {
    const featured = this._apartments().filter((a) => a.isFeatured);
    return featured.length > 0 ? featured : this._apartments().slice(0, 3);
  });
  readonly comments = this._comments.asReadonly();
  readonly draft = this._draft.asReadonly();
  readonly inquiries = this._inquiries.asReadonly();

  readonly currentUserFavoriteIds = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return [] as string[];
    return this._favoritesMap()[user.id] ?? [];
  });

  readonly currentUserListings = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return [] as Apartment[];
    return this._apartments().filter((a) => a.ownerId === user.id);
  });

  readonly currentUserFavorites = computed(() => {
    const favIds = new Set(this.currentUserFavoriteIds());
    return this._apartments().filter((a) => favIds.has(a.id));
  });

  readonly currentUserInquiries = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return [] as Inquiry[];
    return this._inquiries().filter((inq) => inq.senderId === user.id);
  });

  getById(id: string): Apartment | undefined {
    return this._apartments().find((a) => a.id === id);
  }

  isFavorite(apartmentId: string): boolean {
    return this.currentUserFavoriteIds().includes(apartmentId);
  }

  toggleFavorite(apartmentId: string): boolean {
    const user = this.auth.currentUser();
    if (!user) return false;

    const map = { ...this._favoritesMap() };
    const current = map[user.id] ?? [];
    map[user.id] = current.includes(apartmentId)
      ? current.filter((id) => id !== apartmentId)
      : [...current, apartmentId];

    this._favoritesMap.set(map);
    this.saveJson(FAVORITES_KEY, map);
    return true;
  }

  setDraft(draft: ApartmentDraft | null): void {
    this._draft.set(draft);
    if (draft) {
      this.saveJson(DRAFT_KEY, draft);
    } else {
      this.removeKey(DRAFT_KEY);
    }
  }

  submitDraft(): Apartment | null {
    const draft = this._draft();
    const user = this.auth.currentUser();
    if (!draft || !user) return null;

    const { editingId, ...fields } = draft;
    if (editingId) {
      let updatedItem: Apartment | null = null;
      const next = this._apartments().map((apt) => {
        if (apt.id === editingId && apt.ownerId === user.id) {
          updatedItem = { ...apt, ...fields };
          return updatedItem;
        }
        return apt;
      });
      if (!updatedItem) return null;
      this._apartments.set(next);
      this.saveJson(APARTMENTS_KEY, next);
      this.setDraft(null);
      return updatedItem;
    }

    const created: Apartment = {
      ...fields,
      id: `apt-${Date.now()}`,
      ownerId: user.id,
      ownerName: user.name,
      isFeatured: false,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...this._apartments()];
    this._apartments.set(next);
    this.saveJson(APARTMENTS_KEY, next);
    this.setDraft(null);
    return created;
  }

  deleteListing(id: string): boolean {
    const user = this.auth.currentUser();
    if (!user) return false;

    const target = this.getById(id);
    if (!target || target.ownerId !== user.id) return false;

    const next = this._apartments().filter((a) => a.id !== id);
    this._apartments.set(next);
    this.saveJson(APARTMENTS_KEY, next);

    const nextComments = this._comments().filter((c) => c.apartmentId !== id);
    this._comments.set(nextComments);
    this.saveJson(COMMENTS_KEY, nextComments);
    return true;
  }

  getCommentsForListing(apartmentId: string): CommentItem[] {
    return this._comments().filter((c) => c.apartmentId === apartmentId);
  }

  addComment(apartmentId: string, text: string, parentId?: string): CommentItem | null {
    const user = this.auth.currentUser();
    const trimmed = text.trim();
    if (!user || !trimmed) return null;

    const item: CommentItem = {
      id: `cmt-${Date.now()}`,
      apartmentId,
      authorId: user.id,
      authorName: user.name,
      text: trimmed,
      createdAt: new Date().toISOString(),
      ...(parentId ? { parentId } : {}),
    };
    const next = [...this._comments(), item];
    this._comments.set(next);
    this.saveJson(COMMENTS_KEY, next);
    return item;
  }

  sendInquiry(apartmentId: string, message: string): Inquiry | null {
    const user = this.auth.currentUser();
    const apt = this.getById(apartmentId);
    const trimmed = message.trim();
    if (!user || !apt || !trimmed || apt.ownerId === user.id) return null;

    const inquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      apartmentId,
      apartmentTitle: apt.title,
      senderId: user.id,
      senderName: user.name,
      senderEmail: user.email,
      message: trimmed,
      createdAt: new Date().toISOString(),
    };
    const next = [inquiry, ...this._inquiries()];
    this._inquiries.set(next);
    this.saveJson(INQUIRIES_KEY, next);
    return inquiry;
  }

  private loadApartments(): Apartment[] {
    const stored = this.readJson<Apartment[]>(APARTMENTS_KEY);
    if (stored && stored.length > 0) {
      return stored;
    }
    this.saveJson(APARTMENTS_KEY, SEED_APARTMENTS);
    return [...SEED_APARTMENTS];
  }

  private loadComments(): CommentItem[] {
    const stored = this.readJson<CommentItem[]>(COMMENTS_KEY);
    if (stored && stored.length > 0) {
      return stored;
    }
    this.saveJson(COMMENTS_KEY, SEED_COMMENTS);
    return [...SEED_COMMENTS];
  }

  private readJson<T>(key: string): T | null {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private saveJson(key: string, value: unknown): void {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  private removeKey(key: string): void {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}
