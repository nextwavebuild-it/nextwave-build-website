import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { geoEqualEarth, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);

const world = require("world-atlas/land-50m.json");
const land = feature(world, world.objects.land);

const WIDTH = 1200;
const HEIGHT = 600;

const projection = geoEqualEarth().fitExtent(
  [
    [20, 20],
    [WIDTH - 20, HEIGHT - 20],
  ],
  { type: "Sphere" },
);

const pathGenerator = geoPath(projection);
const landPath = pathGenerator(land);

if (!landPath) {
  throw new Error("Unable to generate geographic map.");
}

// Longitude, Latitude
const locations = [
  {
    id: "usa",
    name: "USA",
    longitude: -98.5795,
    latitude: 39.8283,
    offsetX: -8,
    offsetY: 7,
  },
  {
    id: "canada",
    name: "Canada",
    longitude: -106.3468,
    latitude: 56.1304,
    offsetX: -5,
    offsetY: -9,
  },
  {
    id: "uk",
    name: "UK",
    longitude: -2.5,
    latitude: 54,
    offsetX: -6,
    offsetY: -10,
  },
  {
    id: "europe",
    name: "Europe",
    longitude: 15,
    latitude: 50,
    offsetX: 5,
    offsetY: -12,
  },
  {
    id: "africa",
    name: "Africa",
    longitude: 20,
    latitude: 5,
    offsetX: -7,
    offsetY: 12,
  },
  {
    id: "dubai",
    name: "Dubai",
    longitude: 55.2708,
    latitude: 25.2048,
    offsetX: 4,
    offsetY: -10,
  },
  {
    id: "saudi-arabia",
    name: "Saudi Arabia",
    longitude: 45.0792,
    latitude: 23.8859,
    offsetX: -4,
    offsetY: 10,
  },
  {
    id: "pakistan",
    name: "Pakistan",
    longitude: 69.3451,
    latitude: 30.3753,
    offsetX: 7,
    offsetY: -18,
  },
  {
    id: "india",
    name: "India",
    longitude: 78.9629,
    latitude: 20.5937,
    offsetX: 5,
    offsetY: 12,
  },
  {
    id: "asia",
    name: "Asia",
    longitude: 105,
    latitude: 45,
    offsetX: 8,
    offsetY: -10,
  },
  {
    id: "australia",
    name: "Australia",
    longitude: 133.7751,
    latitude: -25.2744,
    offsetX: 2,
    offsetY: 12,
  },
  {
    id: "south-america",
    name: "South America",
    longitude: -60,
    latitude: -15,
    offsetX: -8,
    offsetY: 12,
  },
];

const coordinates = locations.map((location) => {
  const point = projection([location.longitude, location.latitude]);

  if (!point) {
    throw new Error(`Unable to project location: ${location.name}`);
  }

  return {
    id: location.id,
    name: location.name,
    x: (point[0] / WIDTH) * 100,
    y: (point[1] / HEIGHT) * 100,
    offsetX: location.offsetX,
    offsetY: location.offsetY,
  };
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <pattern
      id="world-dots"
      width="5"
      height="5"
      patternUnits="userSpaceOnUse"
    >
      <circle
        cx="2.5"
        cy="2.5"
        r="1.4"
        fill="#D5FF66"
      />
    </pattern>
  </defs>

  <path
    d="${landPath}"
    fill="url(#world-dots)"
  />
</svg>`;

const outputDirectory = path.join(process.cwd(), "public", "maps");

fs.mkdirSync(outputDirectory, { recursive: true });

fs.writeFileSync(path.join(outputDirectory, "world-map.svg"), svg, "utf8");

const dataDirectory = path.join(process.cwd(), "src", "data");

fs.mkdirSync(dataDirectory, { recursive: true });

fs.writeFileSync(
  path.join(dataDirectory, "map-coordinates.json"),
  JSON.stringify(coordinates, null, 2),
  "utf8",
);

console.log("World map generated successfully.");
console.log(`Total locations: ${coordinates.length}`);

console.table(coordinates);
