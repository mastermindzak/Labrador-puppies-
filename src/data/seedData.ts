import { ContactSettings, GalleryItem, PageContent, ParentDog, Puppy } from '../types';

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_labrador_puppies_1796287782453.jpg',
  yellowPuppy: '/src/assets/images/yellow_labrador_puppy_1796287782393.jpg',
  chocolatePuppy: '/src/assets/images/chocolate_labrador_puppy_1796287782180.jpg',
  blackPuppy: '/src/assets/images/black_labrador_puppy_1796287781997.jpg',
  motherNursery: '/src/assets/images/labrador_mother_puppies_1796287782586.jpg',
  countryPaddock: '/src/assets/images/labrador_country_paddock_1796287785018.jpg',
} as const;

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  email: '',
  phone: '',
  whatsappNumber: '',
  facebookUrl: 'https://www.facebook.com/share/14yj8Zk3QzJ/?mibextid=wwXIfr',
  locationLabel: 'Victoria, Australia',
  defaultSourceNumber: '',
};

export const DEFAULT_PAGE_CONTENT: PageContent = {
  heroIntro:
    'Raised in a warm Victorian country home with daily family socialisation, gentle early handling, and full transparency for families seeking a lifelong Labrador Retriever companion.',
  aboutPhilosophy:
    'At Labrador Retriever Puppies, we raise calm, affectionate, and well-adjusted Chocolate, Yellow, and Black Labrador Retrievers in Victoria, Australia. Every litter is planned thoughtfully around sound temperament, gentle family suitability, and attentive care from day one.',
  aboutWelfare:
    'Our mothers and litters live in clean, comfortable home and nursery spaces with natural light, fresh bedding, and regular outdoor paddock time as puppies grow. Puppies experience everyday household sounds, gentle human handling, and age-appropriate enrichment before ever meeting their new families.',
  aboutPlacement:
    'Bringing home a Labrador is a 12-to-15-year commitment. We take time to speak openly with every enquiring household, share factual health and identification paperwork, and ensure every puppy is matched without haste or sales pressure.',
  adoptionIntro:
    'Our placement process is designed to give every family clarity, time to ask questions, and confidence in the health and identification records of their chosen puppy.',
};

// Sample layout profiles ONLY — never presented as genuinely available for purchase.
export const DEMO_PUPPIES: Puppy[] = [
  {
    id: 'demo-yellow-willow',
    slug: 'sample-yellow-labrador-layout',
    name: 'Yellow Labrador Sample Layout',
    colour: 'Yellow',
    sex: 'Female',
    dateOfBirth: '2026-10-08',
    status: 'Unavailable',
    published: true,
    price: '',
    healthRecordsVerified: false,
    microchipNumber: 'Supplied upon verified listing',
    sourceNumber: 'Configured by breeder',
    healthSummary:
      'Sample layout only: Verified veterinary checks and parasite prevention details appear here once confirmed for an individual puppy.',
    vaccinationStatus: 'Pending genuine puppy upload',
    description:
      'Sample visual layout for the Yellow Labrador Puppies category. Genuine puppy photographs, descriptions, and optional pricing appear here once uploaded by the breeder.',
    isDemonstration: true,
    complianceVerified: false,
    images: [GENERATED_IMAGES.yellowPuppy, GENERATED_IMAGES.hero],
    featuredImageIndex: 0,
    videos: [],
  },
  {
    id: 'demo-chocolate-banjo',
    slug: 'sample-chocolate-labrador-layout',
    name: 'Chocolate Labrador Sample Layout',
    colour: 'Chocolate',
    sex: 'Male',
    dateOfBirth: '2026-10-08',
    status: 'Unavailable',
    published: true,
    price: '',
    healthRecordsVerified: false,
    microchipNumber: 'Supplied upon verified listing',
    sourceNumber: 'Configured by breeder',
    healthSummary:
      'Sample layout only: Individual veterinary examination and vaccination dates are displayed only after verification.',
    vaccinationStatus: 'Pending genuine puppy upload',
    description:
      'Sample visual layout for the Chocolate Labrador Puppies category, demonstrating multi-photo browsing, full-screen zoom, and puppy enquiry routing.',
    isDemonstration: true,
    complianceVerified: false,
    images: [GENERATED_IMAGES.chocolatePuppy, GENERATED_IMAGES.hero],
    featuredImageIndex: 0,
    videos: [],
  },
  {
    id: 'demo-black-archie',
    slug: 'sample-black-labrador-layout',
    name: 'Black Labrador Sample Layout',
    colour: 'Black',
    sex: 'Male',
    dateOfBirth: '2026-09-22',
    status: 'Unavailable',
    published: true,
    price: '',
    healthRecordsVerified: false,
    microchipNumber: 'Supplied upon verified listing',
    sourceNumber: 'Configured by breeder',
    healthSummary:
      'Sample layout only: Full identification, worming, and vaccination records are provided to adopting families upon verified upload.',
    vaccinationStatus: 'Pending genuine puppy upload',
    description:
      'Sample visual layout for the Black Labrador Puppies category. No fictional puppy is advertised as available for purchase.',
    isDemonstration: true,
    complianceVerified: false,
    images: [GENERATED_IMAGES.blackPuppy, GENERATED_IMAGES.hero],
    featuredImageIndex: 0,
    videos: [],
  },
];

export const DEMO_PARENTS: ParentDog[] = [
  {
    id: 'demo-parent-honey',
    name: 'Honey (Sample Layout)',
    role: 'Mother',
    colour: 'Yellow',
    temperament: 'Gentle, attentive, calm indoor companion',
    description:
      'Sample parent profile illustrating how Labrador mothers are presented once uploaded by the breeder.',
    imageUrl: GENERATED_IMAGES.motherNursery,
    altText: 'Yellow Labrador Retriever mother resting comfortably beside her young puppies in a clean timber nursery',
  },
  {
    id: 'demo-parent-bruno',
    name: 'Bruno & Pippa (Sample Layout)',
    role: 'Father',
    colour: 'Chocolate',
    temperament: 'Balanced, playful, people-oriented',
    description:
      'Sample parent profile illustrating outdoor paddock life for adult Labrador Retrievers in Victoria.',
    imageUrl: GENERATED_IMAGES.countryPaddock,
    altText: 'Adult Chocolate Labrador and Black Labrador standing side by side in a green Victorian paddock',
  },
];

export const DEMO_GALLERY: GalleryItem[] = [
  {
    id: 'gallery-1',
    title: 'Golden Afternoon in Victoria',
    category: 'Puppies Playing',
    mediaType: 'image',
    caption: 'Yellow, Chocolate, and Black Labrador puppies enjoying gentle outdoor grass time.',
    imageUrl: GENERATED_IMAGES.hero,
    videoUrl: '',
    altText: 'Three Labrador Retriever puppies in yellow, chocolate, and black sitting on green grass in Victoria',
    sortOrder: 1,
  },
  {
    id: 'gallery-2',
    title: 'Yellow Labrador on the Veranda',
    category: 'Individual Puppies',
    mediaType: 'image',
    caption: 'Curious 8-week-old yellow Labrador taking in morning garden sunshine.',
    imageUrl: GENERATED_IMAGES.yellowPuppy,
    videoUrl: '',
    altText: 'Yellow Labrador Retriever puppy sitting on a timber veranda in natural daylight',
    sortOrder: 2,
  },
  {
    id: 'gallery-3',
    title: 'Chocolate Labrador in Clover',
    category: 'Individual Puppies',
    mediaType: 'image',
    caption: 'Early outdoor sensory exploration on clean pasture clover.',
    imageUrl: GENERATED_IMAGES.chocolatePuppy,
    videoUrl: '',
    altText: 'Chocolate Labrador Retriever puppy sitting in green grass and white clover',
    sortOrder: 3,
  },
  {
    id: 'gallery-4',
    title: 'Quiet Rest on the Porch',
    category: 'Growing Up',
    mediaType: 'image',
    caption: 'Calm rest times are just as important as playtime for developing puppies.',
    imageUrl: GENERATED_IMAGES.blackPuppy,
    videoUrl: '',
    altText: 'Black Labrador Retriever puppy resting peacefully on a woven wool blanket',
    sortOrder: 4,
  },
  {
    id: 'gallery-5',
    title: 'Nursery Care with Mum',
    category: 'Labrador Mothers',
    mediaType: 'image',
    caption: 'Clean timber whelping nursery with warm natural window light and soft bedding.',
    imageUrl: GENERATED_IMAGES.motherNursery,
    videoUrl: '',
    altText: 'Yellow Labrador Retriever mother caring for her nursing puppies in a timber nursery',
    sortOrder: 5,
  },
  {
    id: 'gallery-6',
    title: 'Countryside Paddock Walks',
    category: 'Labrador Fathers',
    mediaType: 'image',
    caption: 'Adult Labradors enjoying open Victorian pastureland and fresh air.',
    imageUrl: GENERATED_IMAGES.countryPaddock,
    videoUrl: '',
    altText: 'Adult Chocolate and Black Labrador Retrievers walking across a sunlit Victorian paddock',
    sortOrder: 6,
  },
];
