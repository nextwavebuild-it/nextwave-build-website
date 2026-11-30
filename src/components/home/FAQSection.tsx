import Link from "next/link";
import type { ReactNode } from "react";

type FAQ = {
  id: number;
  question: string;
  answer: ReactNode;
};

const faqs: FAQ[] = [
  {
    id: 1,
    question: "What is NextWave Build?",
    answer:
      "NextWave Build is an online learning platform offering practical, mentor-led programmes in artificial intelligence, e-commerce, dropshipping and freelancing. Our programmes focus on developing practical digital skills for the modern economy.",
  },
  {
    id: 2,
    question: "What courses does NextWave Build offer?",
    answer:
      "NextWave Build offers three flagship programmes: Technology & AI, E-Commerce & Dropshipping and Freelancing & Online Work. Each programme focuses on practical learning and developing relevant digital skills.",
  },
  {
    id: 3,
    question: "Are NextWave Build courses completely online?",
    answer:
      "Yes. Our programmes are delivered online, allowing learners to access training and participate from different locations without attending a physical classroom.",
  },
  {
    id: 4,
    question: "Do I need previous experience to enrol?",
    answer:
      "Our programmes are designed to support beginners as well as learners looking to improve their existing skills. You can explore the individual programme pages for specific learning requirements.",
  },
  {
    id: 5,
    question: "Will I receive mentor support during the course?",
    answer:
      "NextWave Build offers mentor-led learning to help students understand key concepts, develop practical skills and work on projects throughout their learning journey.",
  },
  {
    id: 6,
    question: "Can I study while working full-time?",
    answer:
      "Our online learning format is suitable for working professionals who want to develop new digital skills alongside their existing commitments. We recommend checking the programme schedule before enrolling.",
  },
  {
    id: 7,
    question: "Can international students enrol in NextWave Build courses?",
    answer:
      "Yes. NextWave Build delivers its programmes online, making them accessible to learners in the UAE and internationally.",
  },
  {
    id: 8,
    question: "How do I enrol in a NextWave Build course?",
    answer: (
      <>
        Explore our flagship programmes on the website, choose the course that
        aligns with your learning goals and{" "}
        <a
          href="https://portal.nextwavebuild.com/register"
          target="_blank"
          rel="noopener noreferrer"
          className="faq-registration-link"
        >
          complete your online registration
        </a>
        .
      </>
    ),
  },
];

export default function FAQSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="bg-[#171B1C] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* Left Column - Section Heading */}
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.22em] text-[#D5FF66]"
              style={{ margin: "0 0 16px" }}
            >
              Have Questions?
            </p>

            <h2
              id="faq-heading"
              className="text-3xl font-extrabold uppercase leading-[1.05] tracking-[-0.04em] text-white sm:text-4xl md:text-5xl lg:text-[60px]"
              style={{ margin: 0 }}
            >
              Frequently Asked Questions.
            </h2>

            <p
              className="text-sm leading-relaxed text-white/60 sm:text-base"
              style={{
                margin: "24px 0 0",
                padding: 0,
                maxWidth: "420px",
              }}
            >
              Everything you need to know before starting your learning journey
              with NextWave Build.
            </p>

            {/* Contact CTA */}
            <div className="mt-8">
              <p className="mb-4 text-sm text-white/50">
                Still have questions?
              </p>

              <Link
                href="/contact"
                className="faq-contact-btn inline-flex items-center justify-center gap-3 rounded-lg border border-[#D5FF66]/60 px-6 py-3.5 text-sm font-semibold transition-colors duration-300"
              >
                Contact Us
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right Column - FAQ Accordion */}
          <div className="flex min-w-0 flex-col gap-3">
            {faqs.map((faq, index) => (
              <details
                key={faq.id}
                name="homepage-faq"
                open={index === 0}
                className="group overflow-hidden rounded-xl border border-white/[0.13] bg-[#202425] transition-colors duration-300 hover:border-[#D5FF66]/30 open:border-[#D5FF66]/40"
              >
                {/* FAQ Question */}
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D5FF66] sm:px-6 [&::-webkit-details-marker]:hidden">
                  <h3
                    className="text-sm font-semibold leading-relaxed text-white transition-colors duration-300 group-open:text-[#D5FF66] sm:text-base"
                    style={{ margin: 0 }}
                  >
                    {faq.question}
                  </h3>

                  {/* Plus / Minus Icon */}
                  <span
                    aria-hidden="true"
                    className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D5FF66]/20 bg-[#D5FF66]/[0.04] text-[#D5FF66]"
                  >
                    <span className="absolute h-[1.5px] w-3 bg-current" />

                    <span className="absolute h-3 w-[1.5px] bg-current transition-transform duration-300 group-open:rotate-90" />
                  </span>
                </summary>

                {/* FAQ Answer */}
                <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                  <div className="mb-4 h-px w-full bg-white/10" />

                  <p
                    className="text-sm font-normal leading-[1.9] text-white/70"
                    style={{
                      margin: 0,
                      padding: 0,
                      width: "100%",
                      maxWidth: "none",
                    }}
                  >
                    {faq.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
