export type PuppyColour = 'Chocolate' | 'Yellow' | 'Black';
export type PuppySex = 'Male' | 'Female';
export type PuppyStatus = 'Available' | 'Reserved' | 'Unavailable' | 'Adopted';

export type GalleryCategory =
  | 'Individual Puppies'
  | 'Labrador Mothers'
  | 'Labrador Fathers'
  | 'Puppies Playing'
  | 'Growing Up'
  | 'Family Environment';

export interface Puppy {
  id: string;
  slug: string;
  name: string;
  colour: PuppyColour;
  sex: PuppySex;
  dateOfBirth: string; // YYYY-MM-DD
  status: PuppyStatus;
  published: boolean;
  price: string;
  healthRecordsVerified: boolean;
  microchipNumber: string;
  sourceNumber: string;
  healthSummary: string;
  vaccinationStatus: string;
  description: string;
  isDemonstration: boolean;
  complianceVerified: boolean;
  images: string[];
  featuredImageIndex: number;
  videos: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  suburbOrState: string;
  puppyId: string;
  puppyName: string;
  enquiryType: 'puppy' | 'general';
  message: string;
  status: 'new' | 'replied' | 'archived';
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  mediaType: 'image' | 'video';
  caption: string;
  imageUrl: string;
  videoUrl: string;
  altText: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ParentDog {
  id: string;
  name: string;
  role: 'Mother' | 'Father';
  colour: PuppyColour;
  description: string;
  temperament: string;
  imageUrl: string;
  altText: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Testimonial {
  id: string;
  authorName: string;
  location: string;
  puppyName: string;
  quote: string;
  dateLabel: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactSettings {
  email: string;
  phone: string;
  whatsappNumber: string;
  facebookUrl: string;
  locationLabel: string;
  defaultSourceNumber: string;
  updatedAt?: unknown;
}

export interface PageContent {
  heroIntro: string;
  aboutPhilosophy: string;
  aboutWelfare: string;
  aboutPlacement: string;
  adoptionIntro: string;
  updatedAt?: unknown;
}
