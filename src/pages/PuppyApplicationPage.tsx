import { useEffect, useState } from 'react';
import {
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { GENERATED_IMAGES } from '../data/seedData';
import { useSiteData } from '../context/SiteDataContext';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';

export const APPLICATION_EMAIL = 'sohumroyale@gmail.com';
export const APPLICATION_EMAIL_SUBJECT = 'Labrador Puppy Purchase Application';
export const OFFICIAL_FACEBOOK_PAGE_URL =
  'https://www.facebook.com/share/14yj8Zk3QzJ/?mibextid=wwXIfr';
export const SUPPLIED_APPLICATION_PDF_PATH =
  '/Labrador_Retriever_Puppy_Purchase_Enquiry_Form.pdf';
export const SUPPLIED_APPLICATION_PDF_FILENAME =
  'Labrador_Retriever_Puppy_Purchase_Enquiry_Form.pdf';

const BEFORE_APPLYING_CARDS = [
  {
    index: '01.',
    title: 'A Lifelong Commitment',
    body: 'Labrador Retrievers are affectionate, intelligent and energetic dogs. They need consistent care, attention, exercise and companionship throughout their lives.',
  },
  {
    index: '02.',
    title: 'A Suitable Home',
    body: 'Please consider your living arrangements, available space, household members and whether you have enough time to care for a growing puppy.',
  },
  {
    index: '03.',
    title: 'Veterinary Care',
    body: 'Every puppy should receive appropriate veterinary attention, vaccinations, health checks and preventive care according to its age and veterinary advice.',
  },
  {
    index: '04.',
    title: 'Nutrition and Training',
    body: 'Labradors require proper nutrition, regular exercise, positive reinforcement training and early socialisation.',
  },
  {
    index: '05.',
    title: 'Responsible Ownership',
    body: 'Purchasing a puppy is a long-term commitment. Please ensure that everyone in your household is comfortable with the decision.',
  },
];

const AFTER_SUBMISSION_STEPS = [
  {
    step: '1',
    title: 'Application Received',
    body: 'We receive your completed application and review your enquiry.',
  },
  {
    step: '2',
    title: 'Personal Follow-Up',
    body: 'We contact you to discuss your preferred puppy, availability and any questions.',
  },
  {
    step: '3',
    title: 'Next Steps',
    body: 'We discuss the purchase arrangements, health documentation and collection or delivery options.',
  },
];

const APPLICATION_FAQS = [
  {
    question: 'How do I apply for a Labrador Retriever puppy?',
    answer:
      'Download our Puppy Purchase Enquiry Form (PDF) on this page, fill in all required sections carefully, and return the completed PDF either by email to sohumroyale@gmail.com or by attaching it in a message to our official Facebook page.',
  },
  {
    question: 'Can I enquire about a particular puppy?',
    answer:
      'Yes. You may note the name, identification, coat colour (Yellow, Chocolate, or Black), or sex of a specific puppy on your completed form. We will confirm current individual availability with you during our personal follow-up.',
  },
  {
    question: 'Can I submit my application through Facebook?',
    answer:
      'Yes. After saving your completed PDF application form, tap the Message Us on Facebook button on this page to open our official Facebook page and attach the completed PDF directly to your message.',
  },
  {
    question: 'How long does the application review take?',
    answer:
      'We review every application personally and aim to follow up promptly once your completed form is received. Review times can vary slightly when litters are being cared for, and we appreciate your patience.',
  },
  {
    question: 'Can I discuss delivery or collection arrangements?',
    answer:
      'Yes. Once we have reviewed your enquiry and discussed suitability and availability together, we will talk through safe collection or transport options tailored to your location.',
  },
  {
    question: 'Does submitting an application guarantee a puppy reservation?',
    answer:
      'No. Submitting an application starts a personal conversation and does not constitute automatic approval or a guaranteed reservation. Availability, suitability, and placement arrangements are always confirmed individually.',
  },
];

export function PuppyApplicationPage() {
  const { contactSettings } = useSiteData();
  const [pdfAvailable, setPdfAvailable] = useState<boolean | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const facebookPageUrl = contactSettings.facebookUrl || OFFICIAL_FACEBOOK_PAGE_URL;
  const mailtoHref = `mailto:${APPLICATION_EMAIL}?subject=${encodeURIComponent(
    APPLICATION_EMAIL_SUBJECT
  )}`;

  useEffect(() => {
    let active = true;
    async function verifySuppliedPdf() {
      try {
        const res = await fetch(SUPPLIED_APPLICATION_PDF_PATH, { method: 'HEAD' });
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (active) {
          setPdfAvailable(res.ok && contentType.includes('application/pdf'));
        }
      } catch {
        if (active) setPdfAvailable(false);
      }
    }
    void verifySuppliedPdf();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <SeoHead
        title="Puppy Application – Labrador Retriever Puppies"
        description="Download the Labrador Retriever Puppy Purchase Enquiry Form, review responsible ownership guidelines, and submit your completed puppy application by email or Facebook."
        path="/puppy-application"
      />

      {/* 1. Hero & Page Branding */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium tracking-wide text-[#6D523E]">
              Labrador Retriever Puppies · Victoria, Australia
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#1C3A2B] leading-[1.1]">
              Puppy Application
            </h1>
            <p className="text-base sm:text-lg text-[#3F4A43] leading-relaxed">
              A clear, thoughtful guide to enquiring about and applying for an available
              Labrador Retriever puppy for your family.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#download-form"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Go to Application Form
              </a>
              <a
                href="#submit-application"
                className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-[#C9BFA8] text-[#1E2420] text-sm font-medium hover:bg-[#F1ECE1] transition-colors whitespace-nowrap shrink-0"
              >
                Submission Options
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full min-h-[260px] sm:min-h-[360px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#E5DEC9] bg-white shadow-sm">
              <SafeImage
                src={GENERATED_IMAGES.hero}
                alt="Yellow, Chocolate, and Black Labrador Retriever puppies sitting together on green grass in golden daylight"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Welcome Section */}
      <section className="bg-white border-y border-[#E5DEC9] py-14 lg:py-18">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-medium text-[#6D523E]">Getting Started</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
            Welcome to Your Puppy Application
          </h2>
          <div className="space-y-4 text-base sm:text-lg text-[#3F4A43] leading-relaxed">
            <p>
              Thank you for your interest in welcoming a Labrador Retriever puppy into
              your family. We are delighted that you are considering one of our puppies.
            </p>
            <p>
              We believe every puppy deserves a loving, responsible and permanent home. To
              help us understand your preferences and ensure a smooth purchasing
              experience, we kindly ask prospective buyers to complete our Puppy Purchase
              Enquiry Form.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Information Section – Before Applying */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-3xl space-y-3 mb-10">
          <p className="text-xs font-medium text-[#6D523E]">Important Considerations</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
            What You Should Know Before Bringing Your Puppy Home
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BEFORE_APPLYING_CARDS.map((card) => (
            <article
              key={card.index}
              className="bg-white border border-[#E5DEC9] rounded-2xl p-6 sm:p-7 space-y-3"
            >
              <p className="font-serif text-sm font-medium text-[#6D523E] tabular-nums">
                {card.index}
              </p>
              <h3 className="font-serif text-xl font-semibold text-[#1C3A2B]">
                {card.title}
              </h3>
              <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed">
                {card.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Puppy Application Form Download Section */}
      <section
        id="download-form"
        className="bg-[#F1ECE1]/60 border-y border-[#E5DEC9] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Document-Style Preview Representation */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-[#D4CCB8] rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5DEC9]">
                  <div>
                    <p className="text-xs font-medium text-[#6D523E]">
                      Official PDF Form
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#1C3A2B] mt-0.5">
                      Puppy Purchase Enquiry Form
                    </h3>
                  </div>
                  <FileText
                    className="w-7 h-7 text-[#1C3A2B] shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-3 text-xs text-[#3F4A43]">
                  <p className="font-medium text-[#1E2420]">
                    Sections included in the document:
                  </p>
                  <ul className="space-y-2 border-t border-[#E5DEC9] pt-3">
                    <li className="flex justify-between gap-2 pb-1.5 border-b border-dashed border-[#E5DEC9]">
                      <span>1. Applicant Contact &amp; Location Details</span>
                      <span className="font-mono text-[#56635A]">Required</span>
                    </li>
                    <li className="flex justify-between gap-2 pb-1.5 border-b border-dashed border-[#E5DEC9]">
                      <span>2. Household, Yard &amp; Daily Routine</span>
                      <span className="font-mono text-[#56635A]">Required</span>
                    </li>
                    <li className="flex justify-between gap-2 pb-1.5 border-b border-dashed border-[#E5DEC9]">
                      <span>3. Puppy Coat Colour &amp; Sex Preference</span>
                      <span className="font-mono text-[#56635A]">Required</span>
                    </li>
                    <li className="flex justify-between gap-2">
                      <span>4. Care &amp; Ownership Acknowledgements</span>
                      <span className="font-mono text-[#56635A]">Signature</span>
                    </li>
                  </ul>
                </div>

                <p className="text-[11px] font-mono text-[#56635A] pt-2 border-t border-[#E5DEC9] truncate">
                  {SUPPLIED_APPLICATION_PDF_FILENAME}
                </p>
              </div>
            </div>

            {/* Download Action & Guidance */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium text-[#6D523E]">Step 1 · Download</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
                Download Your Puppy Purchase Application Form
              </h2>
              <p className="text-base text-[#3F4A43] leading-relaxed max-w-2xl">
                Please download the application form, complete all required sections and
                return the completed document to us through email or our official Facebook
                page.
              </p>

              <div className="pt-2 space-y-3">
                {pdfAvailable === true ? (
                  <a
                    href={SUPPLIED_APPLICATION_PDF_PATH}
                    download={SUPPLIED_APPLICATION_PDF_FILENAME}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download Application Form (PDF)
                  </a>
                ) : pdfAvailable === false ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1C3A2B]/45 text-[#FAF8F3] text-sm font-medium cursor-not-allowed"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Download Application Form (PDF)
                    </button>
                    <p
                      role="status"
                      className="text-xs sm:text-sm text-[#6D523E] bg-white border border-[#DFD4BC] rounded-xl p-4 max-w-xl"
                    >
                      The supplied PDF file (
                      <span className="font-mono">{SUPPLIED_APPLICATION_PDF_FILENAME}</span>
                      ) has not been added to the website&rsquo;s public files yet. Please
                      contact us by email or Facebook below and we will gladly send the
                      form directly.
                    </p>
                  </div>
                ) : (
                  <a
                    href={SUPPLIED_APPLICATION_PDF_PATH}
                    download={SUPPLIED_APPLICATION_PDF_FILENAME}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download Application Form (PDF)
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Submitting Your Completed Application */}
      <section
        id="submit-application"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
      >
        <div className="max-w-3xl space-y-3 mb-10">
          <p className="text-xs font-medium text-[#6D523E]">Step 2 · Submit</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
            Submitting Your Completed Application
          </h2>
          <p className="text-base text-[#3F4A43]">
            Once you have filled in and saved your Puppy Purchase Enquiry Form, choose
            whichever submission method is most convenient for you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Option A – Email */}
          <article className="bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#6D523E]">
                Option A · Submit by Email
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                Send Your Completed PDF via Email
              </h3>
              <p className="text-sm text-[#3F4A43] leading-relaxed">
                Click the button below to open a pre-addressed email draft in your email
                app. Please remember to attach your completed{' '}
                <span className="font-mono text-xs">
                  {SUPPLIED_APPLICATION_PDF_FILENAME}
                </span>{' '}
                before sending.
              </p>
              <p className="text-sm text-[#1E2420] pt-1">
                Email:{' '}
                <a
                  href={mailtoHref}
                  className="font-medium text-[#1C3A2B] underline underline-offset-4"
                >
                  {APPLICATION_EMAIL}
                </a>
              </p>
            </div>

            <div>
              <a
                href={mailtoHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors w-full sm:w-auto"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                Email Your Completed Application
              </a>
            </div>
          </article>

          {/* Option B – Facebook */}
          <article className="bg-white border border-[#E5DEC9] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#6D523E]">
                Option B · Submit Through Facebook
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                Attach &amp; Message via Our Official Facebook Page
              </h3>
              <p className="text-sm text-[#3F4A43] leading-relaxed">
                Prefer Facebook Messenger? Open our official Facebook page using the
                button below, start a message, and attach your completed PDF application
                directly in the conversation.
              </p>
              <p className="text-xs text-[#56635A]">
                Your completed PDF file can be attached directly from your phone or
                computer inside Facebook Messenger.
              </p>
            </div>

            <div>
              <a
                href={facebookPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#F1ECE1] transition-colors w-full sm:w-auto"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Message Us on Facebook
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* 6. What Happens After Submission? */}
      <section className="bg-white border-y border-[#E5DEC9] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-10">
            <p className="text-xs font-medium text-[#6D523E]">Step 3 · Review</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
              What Happens After Submission?
            </h2>
            <p className="text-base text-[#3F4A43]">
              Every enquiry is reviewed personally. Availability and suitability are
              confirmed individually after we speak with you.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {AFTER_SUBMISSION_STEPS.map((item) => (
              <li
                key={item.step}
                className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-6 sm:p-7 space-y-3"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1C3A2B] text-[#FAF8F3] font-serif text-base font-semibold tabular-nums">
                  {item.step}
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#1C3A2B]">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="space-y-3 mb-10">
          <p className="text-xs font-medium text-[#6D523E]">Common Questions</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-[#E5DEC9] border-t border-b border-[#E5DEC9]">
          {APPLICATION_FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-serif text-lg sm:text-xl font-semibold text-[#1C3A2B]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#56635A] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm sm:text-base text-[#3F4A43] leading-relaxed pr-8">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Final Contact Section */}
      <section className="bg-[#1C3A2B] text-[#FAF8F3] py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
            We Would Love to Hear From You
          </h2>
          <p className="text-base text-[#FAF8F3]/85 leading-relaxed max-w-2xl mx-auto">
            If you have questions about our puppies or need assistance completing your
            application, please get in touch. We will be happy to guide you through the
            process.
          </p>
          <p className="text-sm text-[#E5DEC9]">
            Email:{' '}
            <a
              href={mailtoHref}
              className="underline underline-offset-4 hover:text-white font-medium"
            >
              {APPLICATION_EMAIL}
            </a>
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#FAF8F3] text-[#1C3A2B] text-sm font-medium hover:bg-[#F1ECE1] transition-colors"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Email Your Completed Application
            </a>
            <a
              href={facebookPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#FAF8F3]/40 text-[#FAF8F3] text-sm font-medium hover:bg-[#FAF8F3]/10 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Message Us on Facebook
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
