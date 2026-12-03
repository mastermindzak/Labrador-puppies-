import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { PER_VERIFICATION_URL } from '../firebase';
import { formatWhatsAppLink } from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { EnquiryForm } from '../components/EnquiryForm';

export function ContactPage() {
  const { contactSettings } = useSiteData();

  const whatsappHref = contactSettings.whatsappNumber
    ? formatWhatsAppLink(
        contactSettings.whatsappNumber,
        'Hello, I am reaching out via the Labrador Retriever Puppies website regarding an enquiry.'
      )
    : null;

  return (
    <>
      <SeoHead
        title="Contact Us | Labrador Retriever Puppies Victoria"
        description="Get in touch with Labrador Retriever Puppies in Victoria, Australia. Submit an adoption enquiry, message on WhatsApp, or visit our Facebook page."
        path="/contact"
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
        <div className="max-w-3xl space-y-4 mb-12">
          <p className="text-xs font-medium text-[#6D523E]">
            Enquiries · {contactSettings.locationLabel || 'Victoria, Australia'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C3A2B]">
            Contact Us
          </h1>
          <p className="text-base sm:text-lg text-[#3F4A43] leading-relaxed">
            We welcome genuine enquiries about our Labrador Retriever puppies, upcoming
            litters, and home suitability. Complete the form below and we will respond
            with thoughtful, honest information.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Contact Enquiry Form */}
          <div className="lg:col-span-7 bg-[#F1ECE1]/55 border border-[#E5DEC9] rounded-2xl p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B] mb-2">
              Send an Enquiry
            </h2>
            <p className="text-sm text-[#3F4A43] mb-6">
              All fields marked with * are required so we can reply accurately.
            </p>
            <EnquiryForm enquiryType="general" />
          </div>

          {/* Right: Breeder Contact Details (strictly configured, zero fabricated address) */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-[#FAF8F3] border border-[#E5DEC9] rounded-2xl p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                Direct Contact Details
              </h2>

              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin
                    className="w-5 h-5 text-[#1C3A2B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-[#1E2420]">Location</p>
                    <p className="text-[#3F4A43]">
                      {contactSettings.locationLabel || 'Victoria, Australia'}
                    </p>
                    <p className="text-xs text-[#56635A] mt-0.5">
                      Private property visits are arranged by appointment only after an
                      initial suitability discussion.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Mail
                    className="w-5 h-5 text-[#1C3A2B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-[#1E2420]">Email</p>
                    {contactSettings.email ? (
                      <a
                        href={`mailto:${contactSettings.email}`}
                        className="text-[#1C3A2B] underline underline-offset-4 hover:text-[#264D3A]"
                      >
                        {contactSettings.email}
                      </a>
                    ) : (
                      <p className="text-[#56635A]">
                        Please use the enquiry form alongside; direct email can be
                        configured in the admin dashboard.
                      </p>
                    )}
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Phone
                    className="w-5 h-5 text-[#1C3A2B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-[#1E2420]">Phone</p>
                    {contactSettings.phone ? (
                      <a
                        href={`tel:${contactSettings.phone.replace(/\s+/g, '')}`}
                        className="text-[#1C3A2B] underline underline-offset-4 hover:text-[#264D3A]"
                      >
                        {contactSettings.phone}
                      </a>
                    ) : (
                      <p className="text-[#56635A]">
                        Phone contact is provided once configured by the breeder.
                      </p>
                    )}
                  </div>
                </li>
              </ul>

              <div className="pt-4 border-t border-[#E5DEC9] flex flex-wrap gap-3">
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Message on WhatsApp
                  </a>
                )}

                {contactSettings.facebookUrl && (
                  <a
                    href={contactSettings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2.5 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#F1ECE1] transition-colors"
                  >
                    Facebook Page
                  </a>
                )}
              </div>
            </div>

            <div className="bg-[#F1ECE1]/70 border border-[#E5DEC9] rounded-2xl p-6 space-y-2">
              <h3 className="font-serif text-lg font-semibold text-[#1C3A2B]">
                Victorian Pet Exchange Register
              </h3>
              {contactSettings.defaultSourceNumber ? (
                <p className="text-sm text-[#3F4A43]">
                  Breeder Source Number:{' '}
                  <span className="font-mono font-medium text-[#1E2420]">
                    {contactSettings.defaultSourceNumber}
                  </span>
                </p>
              ) : (
                <p className="text-sm text-[#3F4A43]">
                  Source numbers and individual puppy microchip details are verified
                  through the Victorian Pet Exchange Register.
                </p>
              )}
              <a
                href={PER_VERIFICATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-medium text-[#1C3A2B] underline underline-offset-4 hover:text-[#264D3A]"
              >
                Open Animal Welfare Victoria Register
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
