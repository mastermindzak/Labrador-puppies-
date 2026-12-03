import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { Enquiry } from '../../types';

export function AdminEnquiriesTab() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'replied' | 'archived'>(
    'all'
  );
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [errorText, setErrorText] = useState<string | null>(null);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setErrorText(null);
    try {
      const snap = await getDocs(
        query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'))
      ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'enquiries'));

      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Enquiry, 'id'>),
      }));
      setEnquiries(rows);

      const drafts: Record<string, string> = {};
      rows.forEach((r) => {
        drafts[r.id] = r.adminNotes || '';
      });
      setNotesDraft(drafts);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Unable to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const handleUpdate = async (
    enquiry: Enquiry,
    nextStatus: Enquiry['status'],
    nextNotes: string
  ) => {
    try {
      await updateDoc(doc(db, 'enquiries', enquiry.id), {
        status: nextStatus,
        adminNotes: nextNotes.slice(0, 1000),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiry.id}`)
      );
      await loadEnquiries();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Failed to update enquiry.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', id)).catch((err) =>
        handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`)
      );
      await loadEnquiries();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    }
  };

  const filtered =
    statusFilter === 'all'
      ? enquiries
      : enquiries.filter((e) => e.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
            Visitor Enquiries
          </h2>
          <p className="text-sm text-[#56635A]">
            Review puppy and general enquiries submitted through the website.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F1ECE1] border border-[#E5DEC9] rounded-lg">
          {(['all', 'new', 'replied', 'archived'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                statusFilter === s
                  ? 'bg-[#1C3A2B] text-[#FAF8F3]'
                  : 'text-[#56635A] hover:text-[#1E2420]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {errorText && (
        <div
          role="alert"
          className="rounded-xl bg-[#FDF2F2] border border-[#E5B8B8] p-4 text-sm text-[#7D2626]"
        >
          {errorText}
        </div>
      )}

      {loading ? (
        <div className="h-40 rounded-2xl bg-[#F1ECE1] border border-[#E5DEC9] animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-8 text-center text-sm text-[#56635A]">
          No enquiries in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#6D523E] uppercase tracking-wide">
                    {item.enquiryType === 'puppy'
                      ? `Puppy Enquiry · ${item.puppyName || item.puppyId}`
                      : 'General Contact Enquiry'}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#1C3A2B] mt-0.5">
                    {item.fullName}
                  </h3>
                  <p className="text-xs text-[#56635A] mt-1">
                    <span>{item.suburbOrState}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <a
                      href={`mailto:${item.email}`}
                      className="text-[#1C3A2B] underline underline-offset-2"
                    >
                      {item.email}
                    </a>
                    {item.phone && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <a
                          href={`tel:${item.phone.replace(/\s+/g, '')}`}
                          className="text-[#1C3A2B] underline underline-offset-2"
                        >
                          {item.phone}
                        </a>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status for enquiry from ${item.fullName}`}
                    value={item.status}
                    onChange={(e) =>
                      handleUpdate(
                        item,
                        e.target.value as Enquiry['status'],
                        notesDraft[item.id] ?? item.adminNotes
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#F1ECE1] border border-[#D4CCB8] text-xs font-medium"
                  >
                    <option value="new">New</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete enquiry from ${item.fullName}`}
                    className="p-2 rounded-lg text-[#7D2626] hover:bg-[#FDF2F2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#1E2420] leading-relaxed bg-[#F1ECE1]/60 rounded-xl p-4">
                {item.message}
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  maxLength={1000}
                  value={notesDraft[item.id] ?? ''}
                  onChange={(e) =>
                    setNotesDraft({ ...notesDraft, [item.id]: e.target.value })
                  }
                  placeholder="Private breeder notes..."
                  className="flex-1 px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleUpdate(item, item.status, notesDraft[item.id] ?? '')
                  }
                  className="px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-xs font-medium hover:bg-[#1C3A2B] hover:text-[#FAF8F3] transition-colors whitespace-nowrap"
                >
                  Save Note
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
