import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Plus, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { ContactSettings, PageContent, Testimonial } from '../../types';

interface AdminReviewsContentTabProps {
  contactSettings: ContactSettings;
  pageContent: PageContent;
  onRefresh: () => Promise<void>;
}

export function AdminReviewsContentTab({
  contactSettings,
  pageContent,
  onRefresh,
}: AdminReviewsContentTabProps) {
  const [contact, setContact] = useState<ContactSettings>(contactSettings);
  const [pages, setPages] = useState<PageContent>(pageContent);
  const [reviews, setReviews] = useState<Testimonial[]>([]);

  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [puppyName, setPuppyName] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [quote, setQuote] = useState('');

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setContact(contactSettings);
  }, [contactSettings]);

  useEffect(() => {
    setPages(pageContent);
  }, [pageContent]);

  const loadAllReviews = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, 'testimonials')).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'testimonials')
      );
      setReviews(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to load reviews.');
    }
  }, []);

  useEffect(() => {
    void loadAllReviews();
  }, [loadAllReviews]);

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await setDoc(doc(db, 'siteContent', 'contact'), {
        email: contact.email.trim().slice(0, 160),
        phone: contact.phone.trim().slice(0, 40),
        whatsappNumber: contact.whatsappNumber.trim().slice(0, 30),
        facebookUrl: contact.facebookUrl.trim().slice(0, 300),
        locationLabel: (contact.locationLabel.trim() || 'Victoria, Australia').slice(0, 120),
        defaultSourceNumber: contact.defaultSourceNumber.trim().toUpperCase().slice(0, 30),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, 'siteContent/contact')
      );
      setFeedback('Contact and compliance settings updated.');
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to update contact settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePages = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await setDoc(doc(db, 'siteContent', 'pages'), {
        heroIntro: pages.heroIntro.trim().slice(0, 800),
        aboutPhilosophy: pages.aboutPhilosophy.trim().slice(0, 2000),
        aboutWelfare: pages.aboutWelfare.trim().slice(0, 2000),
        aboutPlacement: pages.aboutPlacement.trim().slice(0, 2000),
        adoptionIntro: pages.adoptionIntro.trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, 'siteContent/pages')
      );
      setFeedback('Website narrative content updated.');
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to update page content.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !location.trim() || quote.trim().length < 10) return;
    setSaving(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'testimonials'), {
        authorName: authorName.trim().slice(0, 100),
        location: location.trim().slice(0, 100),
        puppyName: puppyName.trim().slice(0, 80),
        dateLabel: (dateLabel.trim() || '2026').slice(0, 40),
        quote: quote.trim().slice(0, 1200),
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, 'testimonials'));
      setAuthorName('');
      setLocation('');
      setPuppyName('');
      setDateLabel('');
      setQuote('');
      setFeedback('Genuine review published.');
      await loadAllReviews();
      await onRefresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to add review.');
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

      {/* Contact & Compliance Configuration */}
      <form
        onSubmit={handleSaveContact}
        className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
            Contact, WhatsApp &amp; Compliance Settings
          </h2>
          <p className="text-sm text-[#56635A]">
            Configure your real contact email, phone number, WhatsApp enquiry number,
            Facebook page URL, and default Victorian Pet Exchange Register source number.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Public Email</label>
            <input
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              placeholder="enquiries@yourdomain.com.au"
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Phone Number</label>
            <input
              type="tel"
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              placeholder="04XX XXX XXX"
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">WhatsApp Number</label>
            <input
              type="tel"
              value={contact.whatsappNumber}
              onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
              placeholder="614XXXXXXXX or 04XXXXXXXX"
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Facebook Page URL</label>
            <input
              type="url"
              value={contact.facebookUrl}
              onChange={(e) => setContact({ ...contact, facebookUrl: e.target.value })}
              placeholder="https://www.facebook.com/..."
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">General Location Label</label>
            <input
              type="text"
              required
              value={contact.locationLabel}
              onChange={(e) => setContact({ ...contact, locationLabel: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              Default Victorian PER Source Number
            </label>
            <input
              type="text"
              value={contact.defaultSourceNumber}
              onChange={(e) =>
                setContact({
                  ...contact,
                  defaultSourceNumber: e.target.value.toUpperCase(),
                })
              }
              placeholder="e.g. MB123456"
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A]"
        >
          Save Contact Settings
        </button>
      </form>

      {/* Website Content Editor */}
      <form
        onSubmit={handleSavePages}
        className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
            Editable Website Content
          </h2>
          <p className="text-sm text-[#56635A]">
            Update Home, About Us, and Adoption Process copy directly.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Home Hero Introduction</label>
            <textarea
              rows={2}
              required
              minLength={10}
              maxLength={800}
              value={pages.heroIntro}
              onChange={(e) => setPages({ ...pages, heroIntro: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              About Us — Breeding Philosophy
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              maxLength={2000}
              value={pages.aboutPhilosophy}
              onChange={(e) => setPages({ ...pages, aboutPhilosophy: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              About Us — Puppy Welfare
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              maxLength={2000}
              value={pages.aboutWelfare}
              onChange={(e) => setPages({ ...pages, aboutWelfare: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              About Us — Responsible Placement
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              maxLength={2000}
              value={pages.aboutPlacement}
              onChange={(e) => setPages({ ...pages, aboutPlacement: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              Adoption Process Introduction
            </label>
            <textarea
              rows={2}
              required
              minLength={10}
              maxLength={1000}
              value={pages.adoptionIntro}
              onChange={(e) => setPages({ ...pages, adoptionIntro: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A]"
        >
          Save Website Content
        </button>
      </form>

      {/* Genuine Owner Reviews */}
      <section className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
            Genuine Owner Testimonials
          </h2>
          <p className="text-sm text-[#56635A]">
            Only add genuine feedback received from real adopting families.
          </p>
        </div>

        <form onSubmit={handleAddReview} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Family / Author Name *"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Location (e.g. Mornington, VIC) *"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
          />
          <input
            type="text"
            placeholder="Puppy Name (Optional)"
            value={puppyName}
            onChange={(e) => setPuppyName(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
          />
          <input
            type="text"
            placeholder="Month / Year (e.g. Nov 2026)"
            value={dateLabel}
            onChange={(e) => setDateLabel(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
          />
          <textarea
            rows={3}
            required
            minLength={10}
            placeholder="Verified family testimonial quote *"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#F1ECE1]/50 border border-[#D4CCB8] text-sm"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Publish Genuine Review
            </button>
          </div>
        </form>

        {reviews.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-[#E5DEC9]">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#F1ECE1]/50 border border-[#E5DEC9]"
              >
                <div className="max-w-2xl">
                  <p className="text-sm text-[#1E2420]">&ldquo;{rev.quote}&rdquo;</p>
                  <p className="text-xs text-[#56635A] mt-1">
                    {rev.authorName} · {rev.location} · {rev.dateLabel}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateDoc(doc(db, 'testimonials', rev.id), {
                        published: !rev.published,
                        updatedAt: serverTimestamp(),
                      }).catch((err) =>
                        handleFirestoreError(
                          err,
                          OperationType.UPDATE,
                          `testimonials/${rev.id}`
                        )
                      );
                      await loadAllReviews();
                      await onRefresh();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#D4CCB8] text-xs font-medium"
                  >
                    {rev.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'testimonials', rev.id)).catch((err) =>
                        handleFirestoreError(
                          err,
                          OperationType.DELETE,
                          `testimonials/${rev.id}`
                        )
                      );
                      await loadAllReviews();
                      await onRefresh();
                    }}
                    aria-label={`Delete review by ${rev.authorName}`}
                    className="p-1.5 text-[#7D2626]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
