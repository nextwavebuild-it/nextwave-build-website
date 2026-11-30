import Image from "next/image";

const GOOGLE_REVIEWS_URL = "https://share.google/gVz0yl4v0nins9EXu";

type Review = {
  id: number;
  name: string;
  initials: string;
  role: string;
  programme: string;
  rating: number;
  review: string;
};

const reviews: Review[] = [
  {
    id: 1,
    name: "Muhammad Umer",
    initials: "MU",
    role: "IT Professional",
    programme: "AI & Technology",
    rating: 5,
    review:
      "I had a great experience with NextWave Build. The team is professional, supportive, and committed to delivering quality services. Their approach is well-organized, and they genuinely focus on providing value and helping people develop their skills. I appreciate their dedication, communication, and overall professionalism. Highly recommended!",
  },
  {
    id: 2,
    name: "Kylie Platero",
    initials: "KP",
    role: "Aspiring Entrepreneur",
    programme: "E-Commerce & Dropshipping",
    rating: 5,
    review:
      "I had a really positive learning experience with NextWave Build. The course gave me a better understanding of the subject, and I appreciated the practical approach to learning. The guidance and support made the experience even better. Definitely a valuable opportunity for anyone looking to develop new skills.",
  },
  {
    id: 3,
    name: "Suzanne Cainiela",
    initials: "SC",
    role: "University Graduate",
    programme: "Freelancing & Online Work",
    rating: 5,
    review:
      "NextWave Build is an excellent company with a strong commitment to quality, innovation, and professional service. Their team is knowledgeable, supportive, and dedicated to helping students develop valuable skills and achieve their goals. They provide a welcoming learning environment with opportunities to gain practical knowledge and prepare for future careers.",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex shrink-0 items-center gap-0.5"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 ${
            index < rating ? "text-[#D5FF66]" : "text-white/20"
          }`}
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

export default function GoogleReviews() {
  return (
    <section
      id="google-reviews"
      aria-labelledby="google-reviews-heading"
      className="bg-[#171B1C] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="mb-10 lg:mb-14">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#D5FF66]">
            Learner Experiences
          </p>

          <h2
            id="google-reviews-heading"
            className="text-3xl font-extrabold uppercase leading-[1.05] tracking-[-0.04em] text-white sm:text-4xl md:text-5xl lg:text-[60px]"
          >
            What Our Learners Say.
          </h2>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {reviews.map((review) => (
            <a
              key={review.id}
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.13] bg-[#202425] p-5 no-underline transition-colors duration-300 hover:border-[#D5FF66]/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D5FF66] sm:p-6"
            >
              {/* Top Accent Line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D5FF66]/40 to-transparent"
              />

              {/* Quote, Google Logo and Stars */}
              <div className="mb-5 flex items-center justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="font-serif text-4xl leading-none text-[#D5FF66]/70"
                >
                  &ldquo;
                </span>

                <div className="flex shrink-0 flex-nowrap items-center gap-3">
                  {/* Google Logo */}
                  <Image
                    src="/assets/google.png"
                    alt="Google"
                    width={68}
                    height={26}
                    className="block shrink-0 object-contain"
                    style={{
                      width: "68px",
                      maxWidth: "68px",
                      height: "auto",
                      margin: 0,
                    }}
                  />

                  {/* Stars */}
                  <StarRating rating={review.rating} />
                </div>
              </div>

              {/* Review Content */}
              <div className="flex-1">
                <p
                  className="text-sm font-normal leading-[1.9] text-white/85"
                  style={{
                    margin: 0,
                    padding: 0,
                    width: "100%",
                    maxWidth: "none",
                  }}
                >
                  {review.review}
                </p>

                {/* Programme Badge */}
                <div className="mb-6 mt-5">
                  <span className="inline-flex rounded-full border border-[#D5FF66]/20 bg-[#D5FF66]/[0.04] px-3 py-1.5 text-[10px] font-semibold text-[#D5FF66]">
                    {review.programme}
                  </span>
                </div>
              </div>

              {/* Reviewer Information */}
              <div className="mt-auto border-t border-white/10 pt-5">
                <div className="flex items-center gap-3">
                  {/* Reviewer Avatar */}
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D5FF66]/20 bg-[#D5FF66]/[0.05] text-sm font-bold text-[#D5FF66]"
                  >
                    {review.initials}
                  </div>

                  {/* Reviewer Name and Role */}
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-sm font-bold text-white"
                      style={{ margin: 0 }}
                    >
                      {review.name}
                    </p>

                    <p
                      className="text-xs text-white/50"
                      style={{ margin: "6px 0 0" }}
                    >
                      {review.role}
                    </p>
                  </div>

                  {/* External Link Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0 text-white/30 transition-colors duration-300 group-hover:text-[#D5FF66]"
                  >
                    <path d="M13 5h6v6" />
                    <path d="M19 5l-9 9" />
                    <path d="M19 13v6H5V5h6" />
                  </svg>

                  <span className="sr-only">
                    View Google Reviews (opens in a new tab)
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
