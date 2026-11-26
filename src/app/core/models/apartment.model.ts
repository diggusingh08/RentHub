export type PropertyType =
  | 'Apartment'
  | 'Studio'
  | 'Condo'
  | 'Independent House'
  | 'Townhouse';

export type LeaseType = 'Long term (6+ months)' | 'Short term' | 'Both';

export type PriceMode = 'Per Month' | 'Utilities included in rent';

export type VegetarianPreference = 'Vegetarian Only' | 'No Preference';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export const PROPERTY_TYPES: readonly PropertyType[] = [
  'Apartment',
  'Studio',
  'Condo',
  'Independent House',
  'Townhouse',
];

export const LEASE_TYPES: readonly LeaseType[] = [
  'Long term (6+ months)',
  'Short term',
  'Both',
];

export const PRICE_MODES: readonly PriceMode[] = [
  'Per Month',
  'Utilities included in rent',
];

export const VEGETARIAN_PREFERENCES: readonly VegetarianPreference[] = [
  'Vegetarian Only',
  'No Preference',
];

export const AMENITY_COLUMNS: readonly (readonly string[])[] = [
  ['Gym/Fitness Center', 'Swimming Pool', 'Car Park', 'Visitors Parking'],
  ['Power Backup', 'Garbage Disposal', 'Private Lawn', 'Water Heater'],
  ['Plant Security System', 'Laundry Service', 'Elevator', 'Club House'],
];

export const ALL_AMENITIES: readonly string[] = AMENITY_COLUMNS.flat();

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export interface Apartment {
  id: string;
  propertyType: PropertyType;
  buildingName: string;
  isShared: boolean;
  streetAddress: string;
  squareFeet: number;
  numberOfBeds: number;
  leaseType: LeaseType;
  expectedRent: number;
  negotiable: boolean;
  priceMode: PriceMode;
  isFurnished: boolean;
  vegetarianPreference: VegetarianPreference;
  amenities: string[];
  contactEmail: string;
  contactPhone: string;
  photos: string[];
  title: string;
  description: string;
  ownerId: string;
  ownerName: string;
  isFeatured: boolean;
  createdAt: string;
}

export type ApartmentDraft = Omit<Apartment, 'id' | 'ownerId' | 'ownerName' | 'isFeatured' | 'createdAt'> & {
  editingId?: string;
};

export interface CommentItem {
  id: string;
  apartmentId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
  parentId?: string;
}

export interface Inquiry {
  id: string;
  apartmentId: string;
  apartmentTitle: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  message: string;
  createdAt: string;
}

export interface ListingFilter {
  search: string;
  minPrice: number | null;
  maxPrice: number | null;
  amenities: string[];
  sort: SortOption;
}
