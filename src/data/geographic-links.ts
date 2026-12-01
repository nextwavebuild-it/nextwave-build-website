export type GeographicLink = {
  id: string;
  name: string;
  href: string;
  enabled: boolean;
};

export const GEOGRAPHIC_LINKS: GeographicLink[] = [
  {
    id: "dubai",
    name: "Dubai",
    href: "/dubai",
    enabled: true,
  },
  {
    id: "uae",
    name: "United Arab Emirates",
    href: "/uae",
    enabled: true,
  },
  {
    id: "saudi-arabia",
    name: "Saudi Arabia",
    href: "/saudi-arabia",
    enabled: false,
  },
  {
    id: "usa",
    name: "USA",
    href: "/usa",
    enabled: false,
  },
  {
    id: "canada",
    name: "Canada",
    href: "/canada",
    enabled: false,
  },
  {
    id: "uk",
    name: "UK",
    href: "/uk",
    enabled: false,
  },
  {
    id: "europe",
    name: "Europe",
    href: "/europe",
    enabled: false,
  },
  {
    id: "africa",
    name: "Africa",
    href: "/africa",
    enabled: false,
  },
  {
    id: "pakistan",
    name: "Pakistan",
    href: "/pakistan",
    enabled: false,
  },
  {
    id: "india",
    name: "India",
    href: "/india",
    enabled: false,
  },
  {
    id: "asia",
    name: "Asia",
    href: "/asia",
    enabled: false,
  },
  {
    id: "australia",
    name: "Australia",
    href: "/australia",
    enabled: false,
  },
  {
    id: "south-america",
    name: "South America",
    href: "/south-america",
    enabled: false,
  },
];

export const ACTIVE_GEOGRAPHIC_LINKS = GEOGRAPHIC_LINKS.filter(
  (location) => location.enabled,
);
