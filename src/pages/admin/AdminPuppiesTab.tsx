import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { GENERATED_IMAGES } from '../../data/seedData';
import { ContactSettings, Puppy, PuppyColour, PuppySex, PuppyStatus } from '../../types';
import {
  deleteStorageMediaByUrl,
  uploadImageAsset,
  uploadVideoAsset,
} from '../../utils/imageUpload';
import {
  FIELD_LIMITS,
  formatAustralianDate,
  isPuppyCompliantForAvailableSale,
  slugify,
} from '../../utils/validation';
import { SafeImage } from '../../components/SafeImage';
import { PuppyCard } from '../../components/PuppyCard';

interface AdminPuppiesTabProps {
  contactSettings: ContactSettings;
  onRefresh: () => Promise<void>;
}

interface PuppyFormState {
  id?: string;
  name: string;
  slug: string;
  colour: PuppyColour;
  sex: PuppySex;
  dateOfBirth: string;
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
}

interface UploadProgressItem {
  id: string;
  name: string;
  pct: number;
  kind: 'image' | 'video';
}

function normalizeAdminPuppy(id: string, raw: Record<string, unknown>): Puppy {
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

export function AdminPuppiesTab({ contactSettings, onRefresh }: AdminPuppiesTabProps) {
  const [adminPuppies, setAdminPuppies] = useState<Puppy[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [editing, setEditing] = useState<PuppyFormState | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [uploads, setUploads] = useState<UploadProgressItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success' | 'warning';
    text: string;
  } | null>(null);

  const loadAdminPuppies = useCallback(async () => {
    setLoadingList(true);
    try {
      const snap = await getDocs(collection(db, 'puppies')).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'puppies')
      );
      const list = snap.docs.map((d) =>
        normalizeAdminPuppy(d.id, d.data() as Record<string, unknown>)
      );
      list.sort((a, b) => {
        const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return tB - tA;
      });
      setAdminPuppies(list);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load puppy catalogue.',
      });
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadAdminPuppies();
  }, [loadAdminPuppies]);

  const openNewForm = () => {
    setFeedback(null);
    setShowPreview(false);
    setEditing({
      name: '',
      slug: '',
      colour: 'Yellow',
      sex: 'Female',
      dateOfBirth: new Date().toISOString().slice(0, 10),
      status: 'Available',
      published: false,
      price: '',
      healthRecordsVerified: false,
      microchipNumber: '',
      sourceNumber: contactSettings.defaultSourceNumber || '',
      healthSummary: '',
      vaccinationStatus: '',
      description: '',
      isDemonstration: false,
      complianceVerified: false,
      images: [],
      featuredImageIndex: 0,
      videos: [],
    });
  };

  const openEditForm = (puppy: Puppy) => {
    setFeedback(null);
    setShowPreview(false);
    setEditing({
      id: puppy.id,
      name: puppy.name,
      slug: puppy.slug,
      colour: puppy.colour,
      sex: puppy.sex,
      dateOfBirth: puppy.dateOfBirth,
      status: puppy.status,
      published: puppy.published,
      price: puppy.price || '',
      healthRecordsVerified: puppy.healthRecordsVerified,
      microchipNumber: puppy.microchipNumber,
      sourceNumber: puppy.sourceNumber,
      healthSummary: puppy.healthSummary,
      vaccinationStatus: puppy.vaccinationStatus,
      description: puppy.description,
      isDemonstration: puppy.isDemonstration,
      complianceVerified: puppy.complianceVerified,
      images: [...puppy.images],
      featuredImageIndex: puppy.featuredImageIndex ?? 0,
      videos: [...(puppy.videos || [])],
    });
  };

  const processMultipleImageFiles = async (files: FileList | File[]) => {
    if (!editing) return;
    const fileArray = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (fileArray.length === 0) {
      setFeedback({ type: 'error', text: 'Please select valid image files (JPG, PNG, WebP).' });
      return;
    }

    const remainingSlots = 12 - editing.images.length;
    if (remainingSlots <= 0) {
      setFeedback({ type: 'error', text: 'Maximum 12 photographs per puppy profile.' });
      return;
    }

    const selected = fileArray.slice(0, remainingSlots);
    const uploadedUrls: string[] = [];
    let fallbackWarning: string | undefined;

    for (const file of selected) {
      const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setUploads((prev) => [...prev, { id: uid, name: file.name, pct: 0, kind: 'image' }]);
      try {
        const res = await uploadImageAsset(file, 'puppies', (pct) => {
          setUploads((prev) =>
            prev.map((u) => (u.id === uid ? { ...u, pct } : u))
          );
        });
        uploadedUrls.push(res.url);
        if (res.warning) fallbackWarning = res.warning;
      } catch (err) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : `Failed to upload ${file.name}.`,
        });
      } finally {
        setUploads((prev) => prev.filter((u) => u.id !== uid));
      }
    }

    if (uploadedUrls.length > 0) {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              images: [...prev.images, ...uploadedUrls].slice(0, 12),
            }
          : null
      );
      if (fallbackWarning) {
        setFeedback({ type: 'warning', text: fallbackWarning });
      }
    }
  };

  const handleReplacePhoto = async (index: number, file: File) => {
    if (!editing) return;
    const uid = `replace-${Date.now()}`;
    setUploads((prev) => [...prev, { id: uid, name: file.name, pct: 0, kind: 'image' }]);
    try {
      const oldUrl = editing.images[index];
      const res = await uploadImageAsset(file, 'puppies', (pct) => {
        setUploads((prev) => prev.map((u) => (u.id === uid ? { ...u, pct } : u)));
      });
      setEditing((prev) => {
        if (!prev) return null;
        const nextImages = [...prev.images];
        nextImages[index] = res.url;
        return { ...prev, images: nextImages };
      });
      if (oldUrl) void deleteStorageMediaByUrl(oldUrl);
      if (res.warning) {
        setFeedback({ type: 'warning', text: res.warning });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to replace photograph.',
      });
    } finally {
      setUploads((prev) => prev.filter((u) => u.id !== uid));
    }
  };

  const handleRemovePhoto = (index: number) => {
    if (!editing) return;
    const removedUrl = editing.images[index];
    const nextImages = editing.images.filter((_, idx) => idx !== index);
    let nextFeatured = editing.featuredImageIndex;
    if (index === nextFeatured) nextFeatured = 0;
    else if (index < nextFeatured) nextFeatured = Math.max(0, nextFeatured - 1);
    if (nextFeatured >= nextImages.length) nextFeatured = 0;

    setEditing({
      ...editing,
      images: nextImages,
      featuredImageIndex: nextFeatured,
    });
    if (removedUrl) void deleteStorageMediaByUrl(removedUrl);
  };

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    if (!editing) return;
    const target = index + direction;
    if (target < 0 || target >= editing.images.length) return;
    const nextImages = [...editing.images];
    [nextImages[index], nextImages[target]] = [nextImages[target], nextImages[index]];

    let nextFeatured = editing.featuredImageIndex;
    if (nextFeatured === index) nextFeatured = target;
    else if (nextFeatured === target) nextFeatured = index;

    setEditing({
      ...editing,
      images: nextImages,
      featuredImageIndex: nextFeatured,
    });
  };

  const handleVideoUpload = async (files: FileList | null) => {
    if (!editing || !files) return;
    const remaining = 4 - editing.videos.length;
    if (remaining <= 0) {
      setFeedback({ type: 'error', text: 'Maximum 4 videos per puppy profile.' });
      return;
    }

    const selected = Array.from(files).slice(0, remaining);
    for (const file of selected) {
      const uid = `vid-${Date.now()}`;
      setUploads((prev) => [...prev, { id: uid, name: file.name, pct: 0, kind: 'video' }]);
      try {
        const url = await uploadVideoAsset(file, 'puppies', (pct) => {
          setUploads((prev) => prev.map((u) => (u.id === uid ? { ...u, pct } : u)));
        });
        setEditing((prev) =>
          prev ? { ...prev, videos: [...prev.videos, url].slice(0, 4) } : null
        );
      } catch (err) {
        setFeedback({
          type: 'error',
          text: err instanceof Error ? err.message : 'Video upload failed.',
        });
      } finally {
        setUploads((prev) => prev.filter((u) => u.id !== uid));
      }
    }
  };

  const handleAddImageUrl = () => {
    if (!editing || !newImageUrl.trim()) return;
    if (editing.images.length >= 12) {
      setFeedback({ type: 'error', text: 'Maximum 12 photographs per puppy listing.' });
      return;
    }
    setEditing({ ...editing, images: [...editing.images, newImageUrl.trim()] });
    setNewImageUrl('');
  };

  const handleAddVideoUrl = () => {
    if (!editing || !newVideoUrl.trim()) return;
    if (editing.videos.length >= 4) {
      setFeedback({ type: 'error', text: 'Maximum 4 videos per puppy listing.' });
      return;
    }
    setEditing({ ...editing, videos: [...editing.videos, newVideoUrl.trim()] });
    setNewVideoUrl('');
  };

  const handleSave = async (e: React.FormEvent, publishNow?: boolean) => {
    e.preventDefault();
    if (!editing) return;
    setFeedback(null);

    const targetPublished =
      typeof publishNow === 'boolean' ? publishNow : editing.published;

    const name = editing.name.trim();
    const slug = slugify(editing.slug || name);
    const microchip = editing.microchipNumber.trim();
    const source = editing.sourceNumber.trim().toUpperCase();
    const description = editing.description.trim();

    if (name.length < 1 || name.length > FIELD_LIMITS.name.max) {
      setFeedback({ type: 'error', text: 'Puppy name or ID is required (1–80 characters).' });
      return;
    }
    if (!FIELD_LIMITS.dateOfBirth.pattern.test(editing.dateOfBirth)) {
      setFeedback({ type: 'error', text: 'Date of birth must use YYYY-MM-DD format.' });
      return;
    }
    if (description.length < 1 || description.length > FIELD_LIMITS.description.max) {
      setFeedback({ type: 'error', text: 'Description is required (1–2000 characters).' });
      return;
    }
    if (editing.images.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Please upload at least one photograph before saving.',
      });
      return;
    }

    const candidate: Pick<
      Puppy,
      'isDemonstration' | 'status' | 'complianceVerified' | 'microchipNumber' | 'sourceNumber'
    > = {
      isDemonstration: editing.isDemonstration,
      status: editing.status,
      complianceVerified: editing.complianceVerified,
      microchipNumber: microchip,
      sourceNumber: source,
    };

    if (
      targetPublished &&
      !editing.isDemonstration &&
      editing.status === 'Available' &&
      !isPuppyCompliantForAvailableSale(candidate)
    ) {
      setFeedback({
        type: 'error',
        text: 'Victorian Compliance Gate: To publish a puppy as Available, please enter its 15-digit microchip number, valid Victorian PER source number (6–20 uppercase characters), and tick the compliance verification box — or save as Draft / Reserved / Unavailable until ready.',
      });
      return;
    }

    setSaving(true);
    try {
      const safeFeatured =
        editing.featuredImageIndex >= 0 &&
        editing.featuredImageIndex < editing.images.length
          ? editing.featuredImageIndex
          : 0;

      const payload = {
        name,
        slug,
        colour: editing.colour,
        sex: editing.sex,
        dateOfBirth: editing.dateOfBirth,
        status: editing.status,
        published: targetPublished,
        price: editing.price.trim().slice(0, FIELD_LIMITS.price.max),
        healthRecordsVerified: editing.healthRecordsVerified,
        microchipNumber: microchip,
        sourceNumber: source,
        healthSummary: editing.healthSummary.trim().slice(0, FIELD_LIMITS.healthSummary.max),
        vaccinationStatus: editing.vaccinationStatus
          .trim()
          .slice(0, FIELD_LIMITS.vaccinationStatus.max),
        description,
        isDemonstration: editing.isDemonstration,
        complianceVerified: editing.complianceVerified,
        images: editing.images.slice(0, 12),
        featuredImageIndex: safeFeatured,
        videos: editing.videos.slice(0, 4),
        updatedAt: serverTimestamp(),
      };

      if (editing.id) {
        await updateDoc(doc(db, 'puppies', editing.id), payload).catch((err) =>
          handleFirestoreError(err, OperationType.UPDATE, `puppies/${editing.id}`)
        );
      } else {
        await addDoc(collection(db, 'puppies'), {
          ...payload,
          createdAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'puppies'));
      }

      setEditing(null);
      setShowPreview(false);
      setFeedback({
        type: 'success',
        text: targetPublished
          ? 'Puppy profile saved and published to the live catalogue.'
          : 'Puppy profile saved as an unpublished draft.',
      });
      await loadAdminPuppies();
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save puppy listing.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (puppy: Puppy, nextStatus: PuppyStatus) => {
    setFeedback(null);
    if (
      puppy.published &&
      !puppy.isDemonstration &&
      nextStatus === 'Available' &&
      !isPuppyCompliantForAvailableSale({ ...puppy, status: 'Available' })
    ) {
      setFeedback({
        type: 'error',
        text: `Cannot set ${puppy.name} to Available while published until a 15-digit microchip, valid PER source number, and verification checkbox are completed.`,
      });
      return;
    }
    try {
      await updateDoc(doc(db, 'puppies', puppy.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `puppies/${puppy.id}`));
      await loadAdminPuppies();
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not update status.',
      });
    }
  };

  const handleTogglePublish = async (puppy: Puppy) => {
    setFeedback(null);
    const nextPublished = !puppy.published;
    if (
      nextPublished &&
      !puppy.isDemonstration &&
      puppy.status === 'Available' &&
      !isPuppyCompliantForAvailableSale(puppy)
    ) {
      setFeedback({
        type: 'error',
        text: `Cannot publish ${puppy.name} as Available without verified 15-digit microchip & PER source number. Open Edit to complete compliance details.`,
      });
      return;
    }
    try {
      await updateDoc(doc(db, 'puppies', puppy.id), {
        published: nextPublished,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `puppies/${puppy.id}`));
      await loadAdminPuppies();
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not toggle publish state.',
      });
    }
  };

  const handleDelete = async (puppy: Puppy) => {
    try {
      await deleteDoc(doc(db, 'puppies', puppy.id)).catch((err) =>
        handleFirestoreError(err, OperationType.DELETE, `puppies/${puppy.id}`)
      );
      puppy.images.forEach((url) => void deleteStorageMediaByUrl(url));
      puppy.videos.forEach((url) => void deleteStorageMediaByUrl(url));
      setFeedback({ type: 'success', text: `Deleted ${puppy.name}.` });
      await loadAdminPuppies();
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not delete listing.',
      });
    }
  };

  const previewPuppy: Puppy | null = editing
    ? {
        id: editing.id || 'preview',
        slug: slugify(editing.slug || editing.name || 'preview'),
        name: editing.name || 'New Puppy Profile',
        colour: editing.colour,
        sex: editing.sex,
        dateOfBirth: editing.dateOfBirth,
        status: editing.status,
        published: true,
        price: editing.price,
        healthRecordsVerified: editing.healthRecordsVerified,
        microchipNumber: editing.microchipNumber,
        sourceNumber: editing.sourceNumber,
        healthSummary: editing.healthSummary,
        vaccinationStatus: editing.vaccinationStatus,
        description: editing.description || 'Description preview will appear here.',
        isDemonstration: editing.isDemonstration,
        complianceVerified: editing.complianceVerified,
        images: editing.images.length > 0 ? editing.images : [GENERATED_IMAGES.hero],
        featuredImageIndex: editing.featuredImageIndex,
        videos: editing.videos,
      }
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
            Puppy Catalogue &amp; Photo Studio
          </h2>
          <p className="text-sm text-[#56635A]">
            Upload multiple puppy photographs and videos, select the main featured photo,
            arrange order, preview, and publish.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Create Puppy Profile
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl p-4 text-sm border ${
            feedback.type === 'error'
              ? 'bg-[#FDF2F2] border-[#E5B8B8] text-[#7D2626]'
              : feedback.type === 'warning'
                ? 'bg-[#FFF8EB] border-[#E6CFA3] text-[#6E4B12]'
                : 'bg-[#EEF3EE] border-[#C6D8C8] text-[#1C3A2B]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {editing && (
        <form
          onSubmit={(e) => handleSave(e)}
          className="bg-white border border-[#D4CCB8] rounded-2xl p-5 sm:p-8 space-y-7 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DEC9] pb-4">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                {editing.id ? `Manage ${editing.name}` : 'New Puppy Profile'}
              </h3>
              <p className="text-xs text-[#56635A] mt-0.5">
                {editing.published ? 'Published to public catalogue' : 'Draft (hidden from public)'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium hover:bg-[#F1ECE1]"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                {showPreview ? 'Hide Preview' : 'Preview Before Publishing'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 rounded-lg text-[#56635A] hover:bg-[#F1ECE1]"
                aria-label="Close form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {showPreview && previewPuppy && (
            <div className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#6D523E]">
                  Live Card &amp; Media Preview
                </p>
                <span className="text-xs text-[#56635A]">
                  {editing.images.length} photo(s) · {editing.videos.length} video(s)
                </span>
              </div>
              <div className="max-w-sm">
                <PuppyCard puppy={previewPuppy} />
              </div>
            </div>
          )}

          {/* PHOTO UPLOAD & ORGANISER STUDIO */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif text-lg font-semibold text-[#1C3A2B]">
                  Puppy Photographs ({editing.images.length} / 12)
                </h4>
                <p className="text-xs text-[#56635A]">
                  Upload multiple photos at once, choose the Main Featured photo, or
                  arrange the display order.
                </p>
              </div>
            </div>

            {/* Drag & Drop Multi-File Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                if (e.dataTransfer.files?.length) {
                  void processMultipleImageFiles(e.dataTransfer.files);
                }
              }}
              className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? 'border-[#1C3A2B] bg-[#EEF3EE]'
                  : 'border-[#D4CCB8] bg-[#FAF8F3]'
              }`}
            >
              <ImagePlus
                className="w-8 h-8 text-[#1C3A2B]/60 mx-auto mb-2"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#1E2420]">
                Drag and drop puppy photos here, or select multiple files
              </p>
              <p className="text-xs text-[#56635A] mt-1 mb-4">
                Supports JPG, PNG, and WebP · Stored via Firebase Storage &amp; Firestore
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-xs font-medium hover:bg-[#264D3A] cursor-pointer">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  Select Multiple Photos
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        void processMultipleImageFiles(e.target.files);
                      }
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL..."
                    className="px-3 py-2 rounded-lg bg-white border border-[#D4CCB8] text-xs w-48 sm:w-64"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3 py-2 rounded-lg border border-[#D4CCB8] bg-white text-xs font-medium hover:bg-[#F1ECE1]"
                  >
                    Add URL
                  </button>
                </div>
              </div>
            </div>

            {/* Active Upload Progress */}
            {uploads.length > 0 && (
              <div className="space-y-2">
                {uploads.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-lg bg-[#F1ECE1] border border-[#E5DEC9] px-4 py-2.5 text-xs"
                  >
                    <div className="flex justify-between mb-1">
                      <span className="font-medium truncate">
                        Uploading {u.kind}: {u.name}
                      </span>
                      <span className="font-mono tabular-nums">{u.pct}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#E5DEC9] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1C3A2B] transition-all"
                        style={{ width: `${u.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Visual Photo Grid with Reorder, Set Main, Replace, Delete */}
            {editing.images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {editing.images.map((url, idx) => {
                  const isMain = idx === editing.featuredImageIndex;
                  return (
                    <div
                      key={`studio-img-${idx}`}
                      className={`rounded-xl overflow-hidden border bg-[#FAF8F3] flex flex-col ${
                        isMain ? 'border-[#1C3A2B] ring-2 ring-[#1C3A2B]/25' : 'border-[#E5DEC9]'
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-[#EAE3D3]">
                        <SafeImage
                          src={url}
                          alt={`Puppy photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#1E2420]/75 text-white text-[11px] font-mono">
                          #{idx + 1}
                        </span>
                        {isMain && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#1C3A2B] text-[#FAF8F3] text-[11px] font-medium">
                            Main Featured
                          </span>
                        )}
                      </div>

                      <div className="p-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({ ...editing, featuredImageIndex: idx })
                            }
                            disabled={isMain}
                            className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded text-[11px] font-medium transition-colors ${
                              isMain
                                ? 'bg-[#EEF3EE] text-[#1C3A2B] cursor-default'
                                : 'border border-[#D4CCB8] text-[#1E2420] hover:bg-[#F1ECE1]'
                            }`}
                          >
                            <Star className="w-3 h-3" aria-hidden="true" />
                            {isMain ? 'Main Photo' : 'Set as Main'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMovePhoto(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move photo ${idx + 1} left`}
                            className="p-1.5 rounded border border-[#D4CCB8] text-[#1E2420] disabled:opacity-35 hover:bg-[#F1ECE1]"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMovePhoto(idx, 1)}
                            disabled={idx === editing.images.length - 1}
                            aria-label={`Move photo ${idx + 1} right`}
                            className="p-1.5 rounded border border-[#D4CCB8] text-[#1E2420] disabled:opacity-35 hover:bg-[#F1ECE1]"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-1">
                          <label className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded border border-[#D4CCB8] text-[11px] font-medium text-[#1E2420] hover:bg-[#F1ECE1] cursor-pointer">
                            <RefreshCw className="w-3 h-3" aria-hidden="true" />
                            Replace
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  void handleReplacePhoto(idx, e.target.files[0]);
                                }
                                e.target.value = '';
                              }}
                              className="hidden"
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(idx)}
                            aria-label={`Delete photo ${idx + 1}`}
                            className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded border border-[#E5B8B8] text-[11px] font-medium text-[#7D2626] hover:bg-[#FDF2F2]"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* PUPPY VIDEOS */}
          <div className="pt-4 border-t border-[#E5DEC9] space-y-3">
            <h4 className="font-serif text-lg font-semibold text-[#1C3A2B]">
              Puppy Videos ({editing.videos.length} / 4)
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium hover:bg-[#F1ECE1] cursor-pointer">
                <Video className="w-4 h-4" aria-hidden="true" />
                Upload Video (MP4 / WebM)
                <input
                  type="file"
                  multiple
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) => {
                    void handleVideoUpload(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>

              <div className="flex flex-1 min-w-[220px] gap-2">
                <input
                  type="url"
                  value={newVideoUrl}
                  onChange={(e) => setNewVideoUrl(e.target.value)}
                  placeholder="Or paste an MP4/WebM video URL..."
                  className="flex-1 px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddVideoUrl}
                  className="px-3 py-2 rounded-lg border border-[#D4CCB8] text-xs font-medium hover:bg-[#F1ECE1]"
                >
                  Add Video URL
                </button>
              </div>
            </div>

            {editing.videos.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {editing.videos.map((vUrl, vIdx) => (
                  <div
                    key={`vid-${vIdx}`}
                    className="rounded-xl border border-[#E5DEC9] bg-[#FAF8F3] p-3 space-y-2"
                  >
                    <video
                      src={vUrl}
                      controls
                      playsInline
                      className="w-full aspect-video rounded-lg bg-black"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#56635A] truncate">Video #{vIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing({
                            ...editing,
                            videos: editing.videos.filter((_, i) => i !== vIdx),
                          });
                          void deleteStorageMediaByUrl(vUrl);
                        }}
                        className="text-[#7D2626] hover:underline font-medium"
                      >
                        Delete Video
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PROFILE INFORMATION */}
          <div className="pt-4 border-t border-[#E5DEC9] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                Puppy Name or ID *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={editing.name}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    name: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                placeholder="e.g. Willow or Collar Pink #2"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                Breed Colour *
              </label>
              <select
                value={editing.colour}
                onChange={(e) =>
                  setEditing({ ...editing, colour: e.target.value as PuppyColour })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              >
                <option value="Yellow">Yellow Labrador Puppies</option>
                <option value="Chocolate">Chocolate Labrador Puppies</option>
                <option value="Black">Black Labrador Puppies</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">Sex *</label>
              <select
                value={editing.sex}
                onChange={(e) =>
                  setEditing({ ...editing, sex: e.target.value as PuppySex })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                Date of Birth *
              </label>
              <input
                type="date"
                required
                value={editing.dateOfBirth}
                onChange={(e) => setEditing({ ...editing, dateOfBirth: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                Availability Status *
              </label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as PuppyStatus })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Unavailable">Unavailable</option>
                <option value="Adopted">Adopted</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                Price (Optional)
              </label>
              <input
                type="text"
                maxLength={40}
                placeholder="e.g. $3,200 (leave blank to omit)"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                15-Digit Microchip Number
              </label>
              <input
                type="text"
                maxLength={30}
                placeholder="e.g. 956000012345678"
                value={editing.microchipNumber}
                onChange={(e) =>
                  setEditing({ ...editing, microchipNumber: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                Victorian PER Source Number
              </label>
              <input
                type="text"
                maxLength={30}
                placeholder="e.g. MB123456"
                value={editing.sourceNumber}
                onChange={(e) =>
                  setEditing({ ...editing, sourceNumber: e.target.value.toUpperCase() })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1E2420] mb-1">
                Individual Puppy Description *
              </label>
              <textarea
                rows={4}
                required
                maxLength={2000}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Describe temperament, personality, early socialisation..."
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#1E2420] mb-1">
                  Health Check Summary
                </label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={editing.healthSummary}
                  onChange={(e) =>
                    setEditing({ ...editing, healthSummary: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E2420] mb-1">
                  Vaccination &amp; Worming Record
                </label>
                <input
                  type="text"
                  maxLength={300}
                  placeholder="e.g. C3 vaccination & worming verified 14 Nov 2026"
                  value={editing.vaccinationStatus}
                  onChange={(e) =>
                    setEditing({ ...editing, vaccinationStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
                />
              </div>
            </div>
          </div>

          {/* Compliance & Publishing Toggles */}
          <div className="space-y-2.5 bg-[#FAF8F3] border border-[#E5DEC9] rounded-xl p-4">
            <label className="flex items-start gap-2.5 text-sm text-[#1E2420] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.healthRecordsVerified}
                onChange={(e) =>
                  setEditing({ ...editing, healthRecordsVerified: e.target.checked })
                }
                className="mt-1"
              />
              <span>
                <strong>Health &amp; Vaccination Records Verified:</strong> Display
                these veterinary and vaccination details on the puppy’s public profile.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-sm text-[#1E2420] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.complianceVerified}
                onChange={(e) =>
                  setEditing({ ...editing, complianceVerified: e.target.checked })
                }
                className="mt-1"
              />
              <span>
                <strong>Victorian Compliance Verified:</strong> Required before publishing
                a genuine puppy as <em>Available</em> (confirms 15-digit microchip and
                Victorian PER source number).
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-sm text-[#1E2420] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) =>
                  setEditing({ ...editing, published: e.target.checked })
                }
                className="mt-1"
              />
              <span>
                <strong>Publish Listing:</strong> Make this profile visible in the public
                catalogue.
              </span>
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-lg border border-[#D4CCB8] text-sm font-medium text-[#1E2420]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSave(e, false)}
              className="px-5 py-2.5 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#F1ECE1] disabled:opacity-60"
            >
              Save as Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSave(e, true)}
              className="px-6 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save & Publish Listing'}
            </button>
          </div>
        </form>
      )}

      {/* Puppies Catalogue Management Table */}
      <div className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden">
        {loadingList ? (
          <div className="p-8 text-center text-sm text-[#56635A]">
            Loading puppy catalogue...
          </div>
        ) : adminPuppies.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#1C3A2B]">
              Your Catalogue Has No Uploaded Puppies Yet
            </h3>
            <p className="text-sm text-[#56635A] max-w-md mx-auto">
              Public visitors currently see sample layout cards with no available puppies
              for sale. Click <strong>Create Puppy Profile</strong> above to upload your
              first genuine puppy photos and details.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E5DEC9] bg-[#F1ECE1]/70 text-xs text-[#56635A]">
                  <th className="py-3.5 px-4 font-semibold">Featured Photo &amp; Puppy</th>
                  <th className="py-3.5 px-4 font-semibold">Category &amp; Media</th>
                  <th className="py-3.5 px-4 font-semibold">Visibility</th>
                  <th className="py-3.5 px-4 font-semibold">Availability</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DEC9]">
                {adminPuppies.map((puppy) => {
                  const thumb =
                    puppy.images[puppy.featuredImageIndex] || puppy.images[0] || '';
                  return (
                    <tr key={puppy.id}>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#EAE3D3] shrink-0">
                            <SafeImage
                              src={thumb}
                              alt={puppy.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-[#1E2420]">{puppy.name}</p>
                            <p className="text-xs text-[#56635A]">
                              DOB: {formatAustralianDate(puppy.dateOfBirth)}
                              {puppy.price && ` · ${puppy.price}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#3F4A43]">
                        <p>
                          {puppy.colour} · {puppy.sex}
                        </p>
                        <p className="text-[#56635A] mt-0.5">
                          {puppy.images.length} photo(s) · {puppy.videos.length} video(s)
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(puppy)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            puppy.published
                              ? 'bg-[#EEF3EE] border-[#C6D8C8] text-[#1C3A2B]'
                              : 'bg-[#FAF8F3] border-[#D4CCB8] text-[#56635A]'
                          }`}
                        >
                          {puppy.published ? (
                            <>
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              Published
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              Draft
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <select
                          aria-label={`Availability for ${puppy.name}`}
                          value={puppy.status}
                          onChange={(e) =>
                            handleQuickStatus(puppy, e.target.value as PuppyStatus)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#F1ECE1] border border-[#D4CCB8] text-xs font-medium"
                        >
                          <option value="Available">Available</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Unavailable">Unavailable</option>
                          <option value="Adopted">Adopted</option>
                        </select>
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditForm(puppy)}
                          className="text-xs font-medium text-[#1C3A2B] underline underline-offset-4 mr-3"
                        >
                          Edit &amp; Photos
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(puppy)}
                          aria-label={`Delete ${puppy.name}`}
                          className="inline-flex items-center text-xs text-[#7D2626] hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
