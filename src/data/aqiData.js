const anchors = [
  { areaName: "Noida Sector 62", lat: 28.6288, lng: 77.3649, profile: "traffic" },
  { areaName: "Noida Sector 18", lat: 28.5707, lng: 77.326, profile: "traffic" },
  { areaName: "Noida Sector 137", lat: 28.5232, lng: 77.4024, profile: "residential" },
  { areaName: "Noida Sector 76", lat: 28.5821, lng: 77.3814, profile: "residential" },
  { areaName: "Noida Sector 150", lat: 28.4657, lng: 77.51, profile: "park" },
  { areaName: "Ek Murti Chowk", lat: 28.5634, lng: 77.3858, profile: "traffic" },
  { areaName: "Char Murti Crossing", lat: 28.5924, lng: 77.3685, profile: "traffic" },
  { areaName: "Golf City Junction", lat: 28.5368, lng: 77.3911, profile: "traffic" },
  { areaName: "Botanical Garden", lat: 28.5649, lng: 77.3345, profile: "park" },
  { areaName: "Delhi Ashram Chowk", lat: 28.5797, lng: 77.2586, profile: "traffic" },
  { areaName: "Delhi ITO", lat: 28.6282, lng: 77.241, profile: "traffic" },
  { areaName: "Delhi Lajpat Nagar", lat: 28.5677, lng: 77.2432, profile: "residential" },
  { areaName: "Delhi Sarita Vihar", lat: 28.5359, lng: 77.2921, profile: "residential" },
  { areaName: "Delhi Nizamuddin", lat: 28.5936, lng: 77.2473, profile: "traffic" }
];

const syntheticBlocks = [
  "Sector Link",
  "Metro Corridor",
  "Market Block",
  "Extension",
  "Residency Road",
  "Service Lane",
  "Green Belt",
  "Chowk"
];

const syntheticAreas = Array.from({ length: 80 }, (_, idx) => {
  const sector = 8 + ((idx * 7) % 145);
  const block = syntheticBlocks[idx % syntheticBlocks.length];
  return `Sector ${sector} ${block}`;
});

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function profileBase(profile) {
  if (profile === "traffic") return 198;
  if (profile === "park") return 88;
  return 152;
}

function profileRange(profile) {
  if (profile === "traffic") return { min: 148, max: 282 };
  if (profile === "park") return { min: 36, max: 128 };
  return { min: 98, max: 210 };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function buildMockPoints() {
  const rand = seededRandom(7132026);
  const points = [];
  const totalPoints = 240;

  for (let i = 0; i < totalPoints; i += 1) {
    const anchor = anchors[i % anchors.length];
    const radial = 0.0025 + rand() * 0.026;
    const angle = rand() * Math.PI * 2;
    const lat = anchor.lat + Math.cos(angle) * radial;
    const lng = anchor.lng + Math.sin(angle) * radial;
    const neighborhoodNoise = (rand() - 0.5) * (anchor.profile === "park" ? 42 : 56);
    const bounds = profileRange(anchor.profile);
    const aqi = clamp(Math.round(profileBase(anchor.profile) + neighborhoodNoise), bounds.min, bounds.max);
    const generatedName = syntheticAreas[(i * 3 + Math.floor(rand() * 15)) % syntheticAreas.length];
    const areaName = i % 5 === 0 ? anchor.areaName : `${anchor.areaName} - ${generatedName}`;

    points.push({
      id: `aqi-${i + 1}`,
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      aqi,
      areaName,
      profile: anchor.profile
    });
  }

  return points;
}

export const aqiData = buildMockPoints();

export const noidaDelhiBounds = {
  minLat: 28.43,
  maxLat: 28.79,
  minLng: 77.18,
  maxLng: 77.55
};
