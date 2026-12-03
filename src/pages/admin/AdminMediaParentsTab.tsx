import React, { useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { Plus, Trash2, Upload, Video } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { DEMO_GALLERY, DEMO_PARENTS, GENERATED_IMAGES } from '../../data/seedData';
import { GalleryCategory, GalleryItem, ParentDog, PuppyColour } from '../../types';
import {
  deleteStorageMediaByUrl,
  uploadImageAsset,
  uploadVideoAsset,
} from '../../utils/imageUpload';
import { SafeImage } from '../../components/SafeImage';

interface AdminMediaParentsTabProps {
  gallery: GalleryItem[];
  isUsingDemoGallery: boolean;
  parents: ParentDog[];
  isUsingDemoParents: boolean;
  onRefresh: () => Promise<void>;
}

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Individual Puppies',
  'Labrador Mothers',
  'Labrador Fathers',
  'Puppies Playing',
  'Growing Up',
  'Family Environment',
];

export function AdminMediaParentsTab({
  gallery,
  isUsingDemoGallery,
  parents,
  isUsingDemoParents,
  onRefresh,
}: AdminMediaParentsTabProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Individual Puppies');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [altText, setAltText] = useState('');
  const [imageUrl, setImageUrl] = useState<string>(GENERATED_IMAGES.hero);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const [parentName, setParentName] = useState('');
  const [parentRole, setParentRole] = useState<'Mother' | 'Father'>('Mother');
  const [parentColour, setParentColour] = useState<PuppyColour>('Yellow');
  const [parentTemperament, setParentTemperament] = useState('');
  const [parentDescription, setParentDescription] = useState('');
  const [parentImage, setParentImage] = useState<string>(GENERATED_IMAGES.motherNursery);
  const [parentAlt, setParentAlt] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleGalleryImageUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setFeedback(null);
    if (files.length === 1) {
      try {
        const res = await uploadImageAsset(files[0], 'gallery', setUploadPct);
        setImageUrl(res.url);
        if (res.warning) setFeedback(res.warning);
      } catch (err) {
        setFeedback(err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setUploadPct(null);
      }
      return;
    }

    // Batch upload multiple gallery photos straight to Firestore!
    setSaving(true);
    let added = 0;
    try {
      for (const file of Array.from(files).filter((f) => f.type.startsWith('image/'))) {
        const res = await uploadImageAsset(file, 'gallery', setUploadPct);
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 100);
        await addDoc(collection(db, 'gallery'), {
          title: cleanTitle || 'Labrador Gallery Photo',
          category,
          mediaType: 'image',
          caption: caption.trim().slice(0, 500),
          imageUrl: res.url,
          videoUrl: '',
          altText: `${cleanTitle || 'Labrador Retriever'} — ${category}`,
          sortOrder: gallery.length + added + 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'gallery'));
        added += 1;
      }
      setFeedback(`Uploaded and published ${added} photograph(s) to ${category}.`);
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Batch upload failed.');
    } finally {
      setUploadPct(null);
      setSaving(false);
    }
  };

  const handleGalleryVideoUpload = async (file: File | undefined) => {
    if (!file) return;
    setFeedback(null);
    try {
      const url = await uploadVideoAsset(file, 'gallery', setUploadPct);
      setVideoUrl(url);
      setMediaType('video');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadPct(null);
    }
  };

  const handleParentUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const res = await uploadImageAsset(file, 'parents', setUploadPct);
      setParentImage(res.url);
      if (res.warning) setFeedback(res.warning);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadPct(null);
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !altText.trim()) return;
    if (mediaType === 'image' && !imageUrl.trim()) return;
    if (mediaType === 'video' && !videoUrl.trim()) return;

    setSaving(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'gallery'), {
        title: title.trim().slice(0, 120),
        category,
        mediaType,
        caption: caption.trim().slice(0, 500),
        imageUrl: mediaType === 'image' ? imageUrl.trim() : imageUrl.trim(),
        videoUrl: mediaType === 'video' ? videoUrl.trim() : '',
        altText: altText.trim().slice(0, 200),
        sortOrder: gallery.length + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'gallery'));
      setTitle('');
      setCaption('');
      setAltText('');
      setVideoUrl('');
      setFeedback('Gallery item published.');
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not add gallery item.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedGallery = async () => {
    setSaving(true);
    try {
      for (const item of DEMO_GALLERY) {
        await addDoc(collection(db, 'gallery'), {
          title: item.title,
          category: item.category,
          mediaType: item.mediaType,
          caption: item.caption,
          imageUrl: item.imageUrl,
          videoUrl: item.videoUrl,
          altText: item.altText,
          sortOrder: item.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'gallery'));
      }
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleAddParent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !parentTemperament.trim() || !parentDescription.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'parents'), {
        name: parentName.trim().slice(0, 80),
        role: parentRole,
        colour: parentColour,
        temperament: parentTemperament.trim().slice(0, 300),
        description: parentDescription.trim().slice(0, 1200),
        imageUrl: parentImage.trim(),
        altText: (parentAlt.trim() || `${parentName} ${parentColour} Labrador`).slice(0, 200),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'parents'));
      setParentName('');
      setParentTemperament('');
      setParentDescription('');
      setParentAlt('');
      setFeedback('Parent Labrador profile added.');
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not add parent dog.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedParents = async () => {
    setSaving(true);
    try {
      for (const p of DEMO_PARENTS) {
        await addDoc(collection(db, 'parents'), {
          name: p.name,
          role: p.role,
          colour: p.colour,
          temperament: p.temperament,
          description: p.description,
          imageUrl: p.imageUrl,
          altText: p.altText,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'parents'));
      }
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      {feedback && (
        <div className="rounded-xl bg-[#EEF3EE] border border-[#C6D8C8] p-4 text-sm text-[#1C3A2B]">
          {feedback}
        </div>
      )}

      {uploadPct !== null && (
        <div className="rounded-xl bg-[#F1ECE1] border border-[#E5DEC9] px-4 py-3 text-xs">
          <div className="flex justify-between mb-1">
            <span>Uploading media...</span>
            <span className="font-mono">{uploadPct}%</span>
          </div>
          <div className="h-1.5 bg-[#E5DEC9] rounded-full overflow-hidden">
            <div className="h-full bg-[#1C3A2B]" style={{ width: `${uploadPct}%` }} />
          </div>
        </div>
      )}

      {/* Gallery Manager */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
              Photo &amp; Video Gallery
            </h2>
            <p className="text-sm text-[#56635A]">
              Upload single or multiple photographs, or upload puppy videos via Firebase
              Storage.
            </p>
          </div>
          {isUsingDemoGallery && (
            <button
              type="button"
              onClick={handleSeedGallery}
              disabled={saving}
              className="px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium"
            >
              Save Starter Gallery to Database
            </button>
          )}
        </div>

        <form
          onSubmit={handleAddGallery}
          className="bg-white border border-[#E5DEC9] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-xs font-medium mb-1">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Media Type *</label>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
              >
                <option value="image">Photograph</option>
                <option value="video">Video</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Descriptive Alt Text *</label>
            <input
              type="text"
              required
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="SEO description of what appears in the photo or video"
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Caption</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap items-center gap-3 pt-1">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium cursor-pointer hover:bg-[#F1ECE1]">
              <Upload className="w-4 h-4" />
              Upload Photo(s)
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  void handleGalleryImageUpload(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium cursor-pointer hover:bg-[#F1ECE1]">
              <Video className="w-4 h-4" />
              Upload Video
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={(e) => {
                  void handleGalleryVideoUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>

            {mediaType === 'image' ? (
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Photo URL"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-xs"
              />
            ) : (
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Video URL (MP4/WebM)"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-xs"
              />
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-xs font-medium hover:bg-[#264D3A]"
            >
              <Plus className="w-4 h-4" />
              Add Single Item
            </button>
          </div>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {gallery.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E5DEC9] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#EAE3D3]">
                {item.mediaType === 'video' ? (
                  <video
                    src={item.videoUrl}
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover bg-black"
                  />
                ) : (
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.altText}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="p-3 flex items-center justify-between gap-2 text-xs">
                <div className="truncate">
                  <p className="font-medium text-[#1E2420] truncate">{item.title}</p>
                  <p className="text-[#56635A] truncate">
                    {item.category} {item.mediaType === 'video' ? '· Video' : ''}
                  </p>
                </div>
                {!isUsingDemoGallery && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'gallery', item.id)).catch((err) =>
                        handleFirestoreError(err, OperationType.DELETE, `gallery/${item.id}`)
                      );
                      if (item.imageUrl) void deleteStorageMediaByUrl(item.imageUrl);
                      if (item.videoUrl) void deleteStorageMediaByUrl(item.videoUrl);
                      await onRefresh();
                    }}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 text-[#7D2626]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Parent Dogs Manager */}
      <section className="pt-8 border-t border-[#E5DEC9] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
              Parent Labradors (About Us)
            </h2>
            <p className="text-sm text-[#56635A]">
              Manage parent dog profiles displayed on the About Us page.
            </p>
          </div>
          {isUsingDemoParents && (
            <button
              type="button"
              onClick={handleSeedParents}
              disabled={saving}
              className="px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium"
            >
              Save Starter Parent Profiles
            </button>
          )}
        </div>

        <form
          onSubmit={handleAddParent}
          className="bg-white border border-[#E5DEC9] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-xs font-medium mb-1">Parent Name *</label>
            <input
              type="text"
              required
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Role *</label>
            <select
              value={parentRole}
              onChange={(e) => setParentRole(e.target.value as 'Mother' | 'Father')}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            >
              <option value="Mother">Mother</option>
              <option value="Father">Father</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Colour *</label>
            <select
              value={parentColour}
              onChange={(e) => setParentColour(e.target.value as PuppyColour)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            >
              <option value="Yellow">Yellow</option>
              <option value="Chocolate">Chocolate</option>
              <option value="Black">Black</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Temperament *</label>
            <input
              type="text"
              required
              value={parentTemperament}
              onChange={(e) => setParentTemperament(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Image Alt Text</label>
            <input
              type="text"
              value={parentAlt}
              onChange={(e) => setParentAlt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium mb-1">Description *</label>
            <textarea
              rows={2}
              required
              value={parentDescription}
              onChange={(e) => setParentDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm"
            />
          </div>
          <div className="md:col-span-3 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  void handleParentUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={parentImage}
              onChange={(e) => setParentImage(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-xs"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-xs font-medium"
            >
              <Plus className="w-4 h-4" />
              Add Parent Dog
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {parents.map((dog) => (
            <div
              key={dog.id}
              className="bg-white border border-[#E5DEC9] rounded-xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#EAE3D3] shrink-0">
                  <SafeImage
                    src={dog.imageUrl}
                    alt={dog.altText}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-medium text-sm text-[#1E2420]">{dog.name}</p>
                  <p className="text-xs text-[#56635A]">
                    {dog.role} · {dog.colour}
                  </p>
                </div>
              </div>
              {!isUsingDemoParents && (
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDoc(doc(db, 'parents', dog.id)).catch((err) =>
                      handleFirestoreError(err, OperationType.DELETE, `parents/${dog.id}`)
                    );
                    if (dog.imageUrl) void deleteStorageMediaByUrl(dog.imageUrl);
                    await onRefresh();
                  }}
                  aria-label={`Delete ${dog.name}`}
                  className="p-2 text-[#7D2626]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
