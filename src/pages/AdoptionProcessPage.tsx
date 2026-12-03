import { Link } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import { PER_VERIFICATION_URL } from '../firebase';
import { SeoHead } from '../components/SeoHead';

const STEPS = [
  {
    number: '01',
    title: 'Browse Available Puppies',
    description:
      'Review current listings, coat colours (Chocolate, Yellow, or Black), dates of birth, and verified identification information. Puppies are only offered as available once their legally required details are supplied.',
  },
  {
    number: '02',
    title: 'Submit an Enquiry',
    description:
      'Use our puppy enquiry form or contact page to introduce your household, living environment, and preferred timing. We value thoughtful conversations over rushed decisions.',
  },
  {
    number: '03',
    title: 'Discuss Suitability & Availability',
    description:
      'We speak with you directly about your daily routine, family setup, and expectations so we can confirm whether a Labrador Retriever puppy is a comfortable match for your home.',
  },
  {
    number: '04',
    title: 'Arrange an Appropriate Meeting',
    description:
      'Where suitable and scheduled in advance, families can arrange an unhurried introduction to meet the puppy and discuss temperament, care habits, and transition planning.',
  },
  {
    number: '05',
    title: 'Review Health & Identification Documents',
    description:
      'Before any commitment is finalised, you will have the opportunity to review the puppy’s individual microchip details, Victorian Pet Exchange Register source number, and verified veterinary/vaccination documentation.',
  },
  {
    number: '06',
    title: 'Complete the Ownership Transfer',
    description:
      'When your puppy is ready to leave for its new home, we complete the official microchip and ownership transfer paperwork and provide settling-in notes for your first weeks together.',
  },
];

export function AdoptionProcessPage() {
  const { pageContent } = useSiteData();

  return (
    <>
      <SeoHead
        title="Adoption & Placement Process | Labrador Retriever Puppies Victoria"
        description="Step-by-step guide to enquiring, meeting, verifying Victorian compliance documents, and welcoming a Labrador Retriever puppy in Victoria."
        path="/adoption-process"
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
        <div className="max-w-3xl space-y-4 mb-12">
          <p className="text-xs font-medium text-[#6D523E]">
            Calm, Transparent Placement · Victoria, Australia
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C3A2B]">
            Our Adoption Process
          </h1>
          <p className="text-base sm:text-lg text-[#3F4A43] leading-relaxed">
            {pageContent.adoptionIntro}
          </p>
        </div>

        <ol className="divide-y divide-[#E5DEC9] border-t border-b border-[#E5DEC9]">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="py-8 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start"
            >
              <div className="sm:col-span-2">
                <span className="font-serif text-2xl font-semibold text-[#6D523E] tabular-nums">
                  {step.number}.
                </span>
              </div>
              <div className="sm:col-span-10 space-y-2">
                <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                  {step.title}
                </h2>
                <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 bg-[#F1ECE1]/70 border border-[#E5DEC9] rounded-2xl p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-serif text-xl font-semibold text-[#1C3A2B]">
              Victorian Pet Exchange Register Verification
            </h2>
            <p className="text-sm text-[#3F4A43] max-w-xl">
              Victorian law requires puppy advertisements to display a valid source number
              and microchip number. You can verify source numbers directly with Animal
              Welfare Victoria.
            </p>
          </div>
          <a
            href={PER_VERIFICATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-lg border border-[#1C3A2B] text-[#1C3A2B] text-sm font-medium hover:bg-[#1C3A2B] hover:text-[#FAF8F3] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Visit Pet Exchange Register
          </a>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            to="/puppies"
            className="px-6 py-3 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
          >
            Browse Puppies
          </Link>
          <Link
            to="/contact"
            className="px-6 py-3 rounded-lg border border-[#C9BFA8] text-[#1E2420] text-sm font-medium hover:bg-[#EAE3D3] transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </>
  );
}
