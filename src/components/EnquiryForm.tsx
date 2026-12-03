import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { FIELD_LIMITS } from '../utils/validation';

interface EnquiryFormProps {
  enquiryType: 'puppy' | 'general';
  puppyId?: string;
  puppyName?: string;
  isDemonstration?: boolean;
}

export function EnquiryForm({
  enquiryType,
  puppyId = '',
  puppyName = '',
  isDemonstration = false,
}: EnquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [suburbOrState, setSuburbOrState] = useState('');
  const [message, setMessage] = useState(
    puppyName && !isDemonstration
      ? `Hello, we would love to learn more about ${puppyName} and discuss suitability for our home.`
      : ''
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSubmittedSuccess(false);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedSuburb = suburbOrState.trim();
    const trimmedMessage = message.trim();

    if (
      trimmedName.length < FIELD_LIMITS.enquiryName.min ||
      trimmedName.length > FIELD_LIMITS.enquiryName.max
    ) {
      setErrorText('Please enter your full name (2 to 120 characters).');
      return;
    }

    if (
      !FIELD_LIMITS.enquiryEmail.pattern.test(trimmedEmail) ||
      trimmedEmail.length > FIELD_LIMITS.enquiryEmail.max
    ) {
      setErrorText('Please enter a valid email address.');
      return;
    }

    if (trimmedPhone.length > FIELD_LIMITS.enquiryPhone.max) {
      setErrorText('Phone number must be 30 characters or fewer.');
      return;
    }

    if (
      trimmedSuburb.length < FIELD_LIMITS.enquirySuburb.min ||
      trimmedSuburb.length > FIELD_LIMITS.enquirySuburb.max
    ) {
      setErrorText('Please tell us your suburb or state (e.g. Ballarat, VIC).');
      return;
    }

    if (
      trimmedMessage.length < FIELD_LIMITS.enquiryMessage.min ||
      trimmedMessage.length > FIELD_LIMITS.enquiryMessage.max
    ) {
      setErrorText('Please write a message of at least 10 characters about your home and enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        fullName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        suburbOrState: trimmedSuburb,
        puppyId: puppyId.slice(0, 128),
        puppyName: puppyName.slice(0, 80),
        enquiryType,
        message: trimmedMessage,
        status: 'new',
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSubmittedSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSuburbOrState('');
      setMessage('');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to deliver your enquiry right now.';
      setErrorText(
        `Your enquiry could not be delivered (${msg}). Please check your internet connection and try again.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedSuccess) {
    return (
      <div
        role="status"
        className="rounded-2xl bg-[#EEF3EE] border border-[#C6D8C8] p-6 sm:p-8"
      >
        <h3 className="font-serif text-xl font-semibold text-[#1C3A2B] mb-2">
          Enquiry Delivered
        </h3>
        <p className="text-sm text-[#1E2420] leading-relaxed mb-4">
          Thank you for reaching out. Your enquiry has been saved directly to our
          breeder inbox and we will review your note thoughtfully before replying.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedSuccess(false)}
          className="px-4 py-2 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#1C3A2B] hover:text-[#FAF8F3] transition-colors"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {isDemonstration && (
        <div className="rounded-xl bg-[#F5EFE2] border border-[#DFD4BC] p-4 text-sm text-[#5C4433]">
          Note: This is a demonstration profile. You may still send a general enquiry
          below regarding upcoming litters or placement suitability.
        </div>
      )}

      {errorText && (
        <div
          role="alert"
          className="rounded-xl bg-[#FDF2F2] border border-[#E5B8B8] p-4 text-sm text-[#7D2626]"
        >
          {errorText}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="enquiry-name"
            className="block text-sm font-medium text-[#1E2420] mb-1.5"
          >
            Full Name *
          </label>
          <input
            id="enquiry-name"
            type="text"
            required
            maxLength={FIELD_LIMITS.enquiryName.max}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Sarah Mitchell"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm text-[#1E2420] focus:border-[#1C3A2B]"
          />
        </div>

        <div>
          <label
            htmlFor="enquiry-email"
            className="block text-sm font-medium text-[#1E2420] mb-1.5"
          >
            Email Address *
          </label>
          <input
            id="enquiry-email"
            type="email"
            required
            maxLength={FIELD_LIMITS.enquiryEmail.max}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm text-[#1E2420] focus:border-[#1C3A2B]"
          />
        </div>

        <div>
          <label
            htmlFor="enquiry-phone"
            className="block text-sm font-medium text-[#1E2420] mb-1.5"
          >
            Phone Number (Optional)
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            maxLength={FIELD_LIMITS.enquiryPhone.max}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="04XX XXX XXX"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm text-[#1E2420] focus:border-[#1C3A2B]"
          />
        </div>

        <div>
          <label
            htmlFor="enquiry-suburb"
            className="block text-sm font-medium text-[#1E2420] mb-1.5"
          >
            Suburb &amp; State *
          </label>
          <input
            id="enquiry-suburb"
            type="text"
            required
            maxLength={FIELD_LIMITS.enquirySuburb.max}
            value={suburbOrState}
            onChange={(e) => setSuburbOrState(e.target.value)}
            placeholder="e.g. Geelong, VIC"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm text-[#1E2420] focus:border-[#1C3A2B]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiry-message"
          className="block text-sm font-medium text-[#1E2420] mb-1.5"
        >
          About Your Home &amp; Enquiry *
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          required
          maxLength={FIELD_LIMITS.enquiryMessage.max}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us a little about your household, yard space, and what you are looking for in a Labrador companion..."
          className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#D4CCB8] text-sm text-[#1E2420] focus:border-[#1C3A2B]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] disabled:opacity-60 transition-colors"
      >
        {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}
