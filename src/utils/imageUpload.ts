import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { storage } from '../firebase';

export interface MediaUploadResult {
  url: string;
  storedVia: 'firebase-storage' | 'firestore-compressed';
  warning?: string;
}

async function resizeImageToBlob(
  file: File,
  maxDimension: number,
  quality: number
): Promise<Blob> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode selected image file.'));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is unavailable in this browser.');

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), 'image/jpeg', quality)
    );
    if (!blob) throw new Error('Failed to encode JPEG image.');
    return blob;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1000,
  maxChars = 140000
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPEG, PNG, or WebP).');
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is not supported in this browser.');

    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of [0.8, 0.68, 0.54, 0.42, 0.32]) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= maxChars) {
        return dataUrl;
      }
    }
    throw new Error('Image is still too large after compression. Please select a smaller photograph.');
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
}

/**
 * Uploads a high-resolution JPEG to Firebase Storage with progress updates.
 * If Storage rules or bucket are unavailable in the Firebase project, falls back to
 * a compressed JPEG Data URL so the photograph still persists in Firestore.
 */
export async function uploadImageAsset(
  file: File,
  folder: 'puppies' | 'gallery' | 'parents',
  onProgress?: (pct: number) => void
): Promise<MediaUploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, or WebP).');
  }

  onProgress?.(5);
  const optimizedBlob = await resizeImageToBlob(file, 1800, 0.88);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${sanitizeFileName(file.name)}.jpg`;
  const storageRef = ref(storage, path);

  try {
    const downloadUrl = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, optimizedBlob, {
        contentType: 'image/jpeg',
      });

      const timeoutId = window.setTimeout(() => {
        task.cancel();
        reject(new Error('Storage upload timed out.'));
      }, 18000);

      task.on(
        'state_changed',
        (snap) => {
          if (snap.totalBytes > 0) {
            const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 95);
            onProgress?.(Math.max(10, pct));
          }
        },
        (err) => {
          window.clearTimeout(timeoutId);
          reject(err);
        },
        async () => {
          window.clearTimeout(timeoutId);
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            onProgress?.(100);
            resolve(url);
          } catch (urlErr) {
            reject(urlErr);
          }
        }
      );
    });

    return { url: downloadUrl, storedVia: 'firebase-storage' };
  } catch (storageErr) {
    // Graceful fallback so admin photos still save and persist across refreshes
    const compressedDataUrl = await compressImageToDataUrl(file);
    onProgress?.(100);
    const reason =
      storageErr instanceof Error ? storageErr.message : 'Firebase Storage unavailable';
    return {
      url: compressedDataUrl,
      storedVia: 'firestore-compressed',
      warning: `Firebase Storage upload was unavailable (${reason}), so this photo was compressed and saved directly in Firestore. Check Firebase Console > Storage Rules to enable full-resolution Storage uploads.`,
    };
  }
}

export async function uploadVideoAsset(
  file: File,
  folder: 'puppies' | 'gallery',
  onProgress?: (pct: number) => void
): Promise<string> {
  if (!file.type.startsWith('video/')) {
    throw new Error('Please select a valid video file (MP4, WebM, or MOV).');
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new Error('Video file must be 50 MB or smaller.');
  }

  onProgress?.(5);
  const path = `${folder}/videos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${sanitizeFileName(file.name)}`;
  const storageRef = ref(storage, path);

  return await new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'video/mp4',
    });

    task.on(
      'state_changed',
      (snap) => {
        if (snap.totalBytes > 0) {
          const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 95);
          onProgress?.(Math.max(10, pct));
        }
      },
      (err) => {
        reject(
          new Error(
            `Video upload failed (${err.message}). Ensure Firebase Storage and storage.rules are enabled in Firebase Console.`
          )
        );
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          onProgress?.(100);
          resolve(url);
        } catch (urlErr) {
          reject(urlErr);
        }
      }
    );
  });
}

export async function deleteStorageMediaByUrl(url: string): Promise<void> {
  if (!url.startsWith('https://firebasestorage.googleapis.com/')) return;
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch {
    // Ignore already-deleted or external URLs cleanly
  }
}
