import Image from "next/image";

import {
  BrainCircuit,
  ShoppingCart,
  Package,
  CalendarDays,
  Clock3,
  Video,
  Radio,
} from "lucide-react";

import styles from "@/app/webinar/webinar.module.css";

const topics = [
  {
    icon: BrainCircuit,
    title: "Artificial Intelligence",
    description: "Explore the power of AI.",
  },
  {
    icon: ShoppingCart,
    title: "E-Commerce",
    description: "Discover online business.",
  },
  {
    icon: Package,
    title: "Dropshipping",
    description: "Understand digital selling.",
  },
];

export default function WebinarHero() {
  return (
    <section className={styles.hero} aria-labelledby="webinar-heading">
      {/* Brand logo */}
      <div className={styles.logoWrapper}>
        <Image
          src="/NextWaveBuild_Horizontal_OnDark_1200px.png"
          alt="NextWave Build"
          width={1200}
          height={300}
          priority
          className={styles.logo}
        />
      </div>

      {/* Webinar badge */}
      <div className={styles.webinarBadge}>
        <Radio size={16} aria-hidden="true" />
        <span>JOIN OUR LIVE WEBINAR</span>
      </div>

      {/* Main heading */}
      <div className={styles.heroCopy}>
        <h1 id="webinar-heading" className={styles.heading}>
          Discover your
          <span>digital future.</span>
        </h1>

        <p className={styles.topicLine}>
          AI <span>·</span> E-Commerce <span>·</span> Dropshipping
        </p>

        <p className={styles.description}>
          Explore in-demand digital skills, discover new opportunities and learn
          how to take your next step in the digital economy.
        </p>
      </div>

      {/* Laptop artwork */}
      <div className={styles.laptopVisual} aria-hidden="true">
        <div className={styles.laptopGlow} />

        <Image
          src="/assets/webinar/webinar-laptop.webp"
          alt=""
          width={1536}
          height={1024}
          priority
          sizes="(max-width: 768px) 85vw, 520px"
          className={styles.laptop}
        />
      </div>

      {/* Webinar topics */}
      <div className={styles.topicCards}>
        {topics.map(({ icon: Icon, title, description }) => (
          <div key={title} className={styles.topicCard}>
            <Icon size={27} strokeWidth={1.6} aria-hidden="true" />

            <h2>{title}</h2>

            <p>{description}</p>
          </div>
        ))}
      </div>

      {/* Event information */}
      <div className={styles.eventDetails}>
        {/* <div className={styles.eventItem}>
          <CalendarDays size={25} aria-hidden="true" />

          <div>
            <span>WEBINAR DATE</span>
            <strong>07 December 2026</strong>
          </div>
        </div> */}

        <div className={styles.eventItem}>
          <Clock3 size={25} aria-hidden="true" />

          <div>
            <span>TIME (UAE)</span>
            <strong>To Be Announced</strong>
          </div>
        </div>

        <div className={styles.eventItem}>
          <Video size={25} aria-hidden="true" />

          <div>
            <span>FORMAT</span>
            <strong>Online Webinar</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
