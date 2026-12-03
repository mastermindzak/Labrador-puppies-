import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_PAGE_CONTENT,
  DEMO_GALLERY,
  DEMO_PARENTS,
  DEMO_PUPPIES,
} from '../data/seedData';
import {
  ContactSettings,
  GalleryItem,
  PageContent,
  ParentDog,
  Puppy,
  Testimonial,
} from '../types';

interface SiteDataContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  loading: boolean;
  puppies: Puppy[];
  isUsingDemoPuppies: boolean;
  gallery: GalleryItem[];
  isUsingDemoGallery: boolean;
  parents: ParentDog[];
  isUsingDemoParents: boolean;
  testimonials: Testimonial[];
  contactSettings: ContactSettings;
  pageContent: PageContent;
  refreshPublicData: () => Promise<void>;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | undefined>(undefined);

function normalizePuppy(id: string, raw: Record<string, unknown>): Puppy {
  const images = Array.isArray(raw.images) ? (raw.images as string[]) : [];
  const featuredIdx =
    typeof raw.featuredImageIndex === 'number' &&
    raw.featuredImageIndex >= 0 &&
    raw.featuredImageIndex < images.length
      ? raw.featuredImageIndex
      : 0;
  return {
    id,
    slug: String(raw.slug ?? id),
    name: String(raw.name ?? 'Unnamed Puppy'),
    colour: (raw.colour as Puppy['colour']) ?? 'Yellow',
    sex: (raw.sex as Puppy['sex']) ?? 'Female',
    dateOfBirth: String(raw.dateOfBirth ?? ''),
    status: (raw.status as Puppy['status']) ?? 'Unavailable',
    published: typeof raw.published === 'boolean' ? raw.published : true,
    price: String(raw.price ?? ''),
    healthRecordsVerified: Boolean(raw.healthRecordsVerified),
    microchipNumber: String(raw.microchipNumber ?? ''),
    sourceNumber: String(raw.sourceNumber ?? ''),
    healthSummary: String(raw.healthSummary ?? ''),
    vaccinationStatus: String(raw.vaccinationStatus ?? ''),
    description: String(raw.description ?? ''),
    isDemonstration: Boolean(raw.isDemonstration),
    complianceVerified: Boolean(raw.complianceVerified),
    images,
    featuredImageIndex: featuredIdx,
    videos: Array.isArray(raw.videos) ? (raw.videos as string[]) : [],
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function normalizeGalleryItem(id: string, raw: Record<string, unknown>): GalleryItem {
  return {
    id,
    title: String(raw.title ?? 'Gallery Item'),
    category: (raw.category as GalleryItem['category']) ?? 'Individual Puppies',
    mediaType: raw.mediaType === 'video' ? 'video' : 'image',
    caption: String(raw.caption ?? ''),
    imageUrl: String(raw.imageUrl ?? ''),
    videoUrl: String(raw.videoUrl ?? ''),
    altText: String(raw.altText ?? raw.title ?? 'Labrador Retriever photograph'),
    sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 0,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const [puppies, setPuppies] = useState<Puppy[]>(DEMO_PUPPIES);
  const [isUsingDemoPuppies, setIsUsingDemoPuppies] = useState(true);

  const [gallery, setGallery] = useState<GalleryItem[]>(DEMO_GALLERY);
  const [isUsingDemoGallery, setIsUsingDemoGallery] = useState(true);

  const [parents, setParents] = useState<ParentDog[]>(DEMO_PARENTS);
  const [isUsingDemoParents, setIsUsingDemoParents] = useState(true);

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [contactSettings, setContactSettings] = useState<ContactSettings>(
    DEFAULT_CONTACT_SETTINGS
  );
  const [pageContent, setPageContent] = useState<PageContent>(DEFAULT_PAGE_CONTENT);

  const checkAdminRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser || !currentUser.emailVerified) {
      setIsAdmin(false);
      return;
    }
    if (currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
      setIsAdmin(true);
      return;
    }
    try {
      const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
      setIsAdmin(adminDoc.exists());
    } catch {
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await checkAdminRole(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, [checkAdminRole]);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        puppiesSnap,
        gallerySnap,
        parentsSnap,
        testimonialsSnap,
        contactSnap,
        pagesSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'puppies'), where('published', '==', true))).catch(
          (err) => handleFirestoreError(err, OperationType.LIST, 'puppies')
        ),
        getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'))).catch((err) =>
          handleFirestoreError(err, OperationType.LIST, 'gallery')
        ),
        getDocs(collection(db, 'parents')).catch((err) =>
          handleFirestoreError(err, OperationType.LIST, 'parents')
        ),
        getDocs(
          query(collection(db, 'testimonials'), where('published', '==', true))
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'testimonials')),
        getDoc(doc(db, 'siteContent', 'contact')).catch((err) =>
          handleFirestoreError(err, OperationType.GET, 'siteContent/contact')
        ),
        getDoc(doc(db, 'siteContent', 'pages')).catch((err) =>
          handleFirestoreError(err, OperationType.GET, 'siteContent/pages')
        ),
      ]);

      if (!puppiesSnap.empty) {
        const list = puppiesSnap.docs.map((d) =>
          normalizePuppy(d.id, d.data() as Record<string, unknown>)
        );
        list.sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tB - tA;
        });
        setPuppies(list);
        setIsUsingDemoPuppies(false);
      } else {
        setPuppies(DEMO_PUPPIES);
        setIsUsingDemoPuppies(true);
      }

      if (!gallerySnap.empty) {
        setGallery(
          gallerySnap.docs.map((d) =>
            normalizeGalleryItem(d.id, d.data() as Record<string, unknown>)
          )
        );
        setIsUsingDemoGallery(false);
      } else {
        setGallery(DEMO_GALLERY);
        setIsUsingDemoGallery(true);
      }

      if (!parentsSnap.empty) {
        setParents(
          parentsSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ParentDog, 'id'>),
          }))
        );
        setIsUsingDemoParents(false);
      } else {
        setParents(DEMO_PARENTS);
        setIsUsingDemoParents(true);
      }

      setTestimonials(
        testimonialsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Testimonial, 'id'>),
        }))
      );

      if (contactSnap.exists()) {
        const data = contactSnap.data() as Partial<ContactSettings>;
        setContactSettings({
          ...DEFAULT_CONTACT_SETTINGS,
          ...data,
          facebookUrl: data.facebookUrl?.trim() || DEFAULT_CONTACT_SETTINGS.facebookUrl,
        });
      }

      if (pagesSnap.exists()) {
        setPageContent({
          ...DEFAULT_PAGE_CONTENT,
          ...(pagesSnap.data() as Partial<PageContent>),
        });
      }
    } catch (err) {
      console.error('Error loading site data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const signInAdmin = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <SiteDataContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        loading,
        puppies,
        isUsingDemoPuppies,
        gallery,
        isUsingDemoGallery,
        parents,
        isUsingDemoParents,
        testimonials,
        contactSettings,
        pageContent,
        refreshPublicData,
        signInAdmin,
        signOutAdmin,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
