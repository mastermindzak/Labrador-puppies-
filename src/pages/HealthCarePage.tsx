import { Link } from 'react-router-dom';
import { GENERATED_IMAGES } from '../data/seedData';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';

const CARE_TOPICS = [
  {
    index: '01.',
    title: 'Responsible Puppy Ownership',
    content:
      'Labrador Retrievers are affectionate, active dogs that typically live 12 to 15 years. Responsible ownership means planning for ongoing veterinary care, council registration in Victoria, secure fencing, daily mental stimulation, and consistent family companionship throughout every stage of life.',
  },
  {
    index: '02.',
    title: 'Veterinary Health Checks',
    content:
      'Before any individual puppy goes to a new home, a qualified veterinarian should complete a physical examination covering heart, eyes, ears, coat, teeth, and overall development. Individual veterinary records are supplied and verified per puppy—never assumed or generalised across a litter.',
  },
  {
    index: '03.',
    title: 'Vaccination & Worming Records',
    content:
      'Each puppy requires documented dates for intestinal worming treatments and its initial puppy vaccination schedule, along with clear guidance on when follow-up booster vaccinations are due with your local Victorian veterinarian.',
  },
  {
    index: '04.',
    title: 'Nutrition & Growth Balance',
    content:
      'Large-breed puppies benefit from measured, balanced nutrition formulated to support steady bone and joint development rather than rapid weight gain. Transitioning gradually from the puppy’s familiar diet over 7 to 10 days helps prevent digestive upset.',
  },
  {
    index: '05.',
    title: 'Grooming & Coat Care',
    content:
      'Labradors have a dense, water-resistant double coat. Weekly brushing removes loose undercoat hair, especially during seasonal shedding, while routine nail trimming and gentle ear checks after swimming help keep your dog comfortable.',
  },
  {
    index: '06.',
    title: 'Age-Appropriate Exercise',
    content:
      'While adult Labradors enjoy brisk walks and retrieving games, young puppies have developing growth plates. Short, gentle play sessions on grass and low-impact exploration are far healthier than long forced runs or repetitive jumping.',
  },
  {
    index: '07.',
    title: 'Positive Socialisation',
    content:
      'Between 8 and 16 weeks, calm, positive exposure to varied surfaces, gentle household visitors, car travel, and safe environments (respecting vaccination advice from your vet) helps shape a confident, adaptable adult Labrador.',
  },
  {
    index: '08.',
    title: 'Preparing Your Home',
    content:
      'Before arrival day, prepare a quiet sleeping crate or bed area away from drafts, puppy-proof electrical cords and toxic garden plants, arrange secure boundary fencing, and stock stainless steel food and water bowls alongside safe chew toys.',
  },
];

export function HealthCarePage() {
  return (
    <>
      <SeoHead
        title="Health & Puppy Care Guide | Labrador Retriever Puppies Victoria"
        description="Essential guidance on responsible Labrador Retriever puppy ownership, veterinary health checks, vaccinations, nutrition, grooming, exercise, and home preparation."
        path="/health-and-care"
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-medium text-[#6D523E]">
              Education &amp; Welfare · Victoria, Australia
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C3A2B]">
              Health &amp; Puppy Care
            </h1>
            <p className="text-base sm:text-lg text-[#3F4A43] leading-relaxed">
              Practical, honest guidance to help Victorian families prepare for a Labrador
              Retriever puppy—covering preventive healthcare, nutrition, gentle exercise,
              and everyday home routines.
            </p>
            <p className="text-xs text-[#56635A] leading-relaxed bg-[#F1ECE1] border border-[#E5DEC9] rounded-xl p-4">
              Factual Notice: We never claim an individual puppy has received specific
              veterinary treatment unless verified documentation for that specific puppy is
              supplied on its profile and at handover.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#E5DEC9] aspect-[4/3] bg-[#EAE3D3]">
              <SafeImage
                src={GENERATED_IMAGES.chocolatePuppy}
                alt="Healthy Chocolate Labrador Retriever puppy sitting peacefully in green clover"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CARE_TOPICS.map((topic) => (
            <article
              key={topic.index}
              className="bg-[#F1ECE1]/60 border border-[#E5DEC9] rounded-2xl p-7 space-y-2.5"
            >
              <p className="font-serif text-sm font-medium text-[#6D523E] tabular-nums">
                {topic.index}
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                {topic.title}
              </h2>
              <p className="text-sm sm:text-base text-[#3F4A43] leading-relaxed">
                {topic.content}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-[#1C3A2B] text-[#FAF8F3] p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
              Have a question about caring for a Labrador puppy?
            </h2>
            <p className="text-sm sm:text-base text-[#FAF8F3]/85">
              We are always happy to discuss feeding routines, fencing, or suitability for
              children and other pets before you decide.
            </p>
          </div>
          <Link
            to="/contact"
            className="px-6 py-3 rounded-lg bg-[#FAF8F3] text-[#1C3A2B] text-sm font-medium hover:bg-[#F1ECE1] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            Ask a Question
          </Link>
        </div>
      </section>
    </>
  );
}
