import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Globe2 } from "lucide-react";

import coordinates from "@/data/map-coordinates.json";

import { GEOGRAPHIC_LINKS } from "@/data/geographic-links";

export default function GlobalLearning() {
  return (
    <section
      id="global-learning"
      aria-labelledby="global-learning-heading"
      className="relative overflow-hidden py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D5FF66]/20 bg-[#D5FF66]/5 px-4 py-2">
            <Globe2 className="h-4 w-4 text-[#D5FF66]" aria-hidden="true" />

            <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#D5FF66]">
              Global Learning. Local Relevance.
            </span>
          </div>

          <h2
            id="global-learning-heading"
            className="text-4xl font-semibold tracking-tight text-white md:text-5xl lg:text-6xl"
          >
            Learn Without <span className="text-[#D5FF66]">Borders.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg">
            Develop practical skills in artificial intelligence, e-commerce and
            freelancing with mentor-led online programmes designed for learners
            worldwide.
          </p>
        </div>

        {/* World map */}
        <div className="relative mx-auto mt-12 max-w-6xl md:mt-16">
          {/* Ambient background glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(213,255,102,0.06),transparent_70%)]"
          />

          <div className="relative aspect-[2/1] w-full">
            {/* Accurate SVG base map */}
            <Image
              src="/maps/world-map.svg"
              alt=""
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-contain opacity-60"
            />

            {/* Connecting lines */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
              aria-hidden="true"
            >
              {coordinates.map((location) => (
                <line
                  key={location.id}
                  x1={location.x}
                  y1={location.y}
                  x2={location.x + location.offsetX}
                  y2={location.y + location.offsetY}
                  stroke="#D5FF66"
                  strokeWidth="0.8"
                  strokeOpacity="0.65"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            {/* Geographic markers */}
            {coordinates.map((location) => {
              const destination = GEOGRAPHIC_LINKS.find(
                (item) => item.id === location.id,
              );

              const isActive = destination?.enabled ?? false;

              return (
                <div key={location.id}>
                  {/* Geographic marker */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                    style={{
                      left: `${location.x}%`,
                      top: `${location.y}%`,
                    }}
                  >
                    {/* Pulse */}
                    {isActive && (
                      <span className="absolute h-6 w-6 rounded-full bg-[#D5FF66]/30 motion-safe:animate-ping" />
                    )}

                    {/* Outer glow */}
                    <span className="absolute h-5 w-5 rounded-full bg-[#D5FF66]/10 md:h-8 md:w-8" />

                    {/* Marker ring */}
                    <span
                      className={`relative flex h-3 w-3 items-center justify-center rounded-full border border-[#D5FF66] bg-[#101214] md:h-5 md:w-5 ${
                        isActive
                          ? "shadow-[0_0_20px_rgba(213,255,102,0.75)]"
                          : ""
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D5FF66] md:h-2.5 md:w-2.5" />
                    </span>
                  </div>

                  {/* Desktop location label */}
                  <div
                    className="absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 md:block"
                    style={{
                      left: `${location.x + location.offsetX}%`,
                      top: `${location.y + location.offsetY}%`,
                    }}
                  >
                    {isActive && destination ? (
                      <Link
                        href={destination.href}
                        aria-label={`Explore online courses in ${location.name}`}
                        className="group inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D5FF66]/60 bg-[#101214] px-3 py-1.5 text-xs font-semibold text-[#D5FF66]! shadow-lg transition-colors duration-200 hover:bg-[#D5FF66] hover:text-[#101214]! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D5FF66] lg:text-sm"
                      >
                        {location.name}

                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[#D5FF66]! transition-colors group-hover:text-[#101214]!"
                          aria-hidden="true"
                        />
                      </Link>
                    ) : (
                      <span className="inline-flex whitespace-nowrap rounded-md border border-[#D5FF66]/25 bg-[#101214] px-3 py-1.5 text-xs font-medium text-[#D5FF66]/80 lg:text-sm">
                        {location.name}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile location labels */}
          <div className="mt-6 grid grid-cols-3 gap-2 md:hidden">
            {coordinates.map((location) => {
              const destination = GEOGRAPHIC_LINKS.find(
                (item) => item.id === location.id && item.enabled,
              );

              const className =
                "flex items-center justify-center gap-1.5 rounded-md border border-[#D5FF66]/20 bg-[#D5FF66]/5 px-2 py-3 text-center text-xs text-[#D5FF66]";

              return destination ? (
                <Link
                  key={location.id}
                  href={destination.href}
                  className={`${className} group cursor-pointer text-[#D5FF66]! transition-colors duration-200 hover:bg-[#D5FF66] hover:text-[#101214]!`}
                >
                  {location.name}

                  <ArrowUpRight
                    className="h-3 w-3 text-[#D5FF66]! transition-colors group-hover:text-[#101214]!"
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                <span key={location.id} className={className}>
                  {location.name}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
