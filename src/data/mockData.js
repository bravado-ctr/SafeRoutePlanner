const NOIDA_CENTER = { lat: 28.6139, lng: 77.2090 };

/** Map legacy layout percentages to a small bbox around Noida for Leaflet. */
function offsetFromPercent(x, y) {
  const dLng = ((x - 50) / 50) * 0.062;
  const dLat = -((y - 50) / 50) * 0.048;
  return { lat: NOIDA_CENTER.lat + dLat, lng: NOIDA_CENTER.lng + dLng };
}

export const aqiPoints = [
  { id: 1, x: 18, y: 26, value: 42, location: "Sector 18", ...offsetFromPercent(18, 26) },
  { id: 2, x: 28, y: 48, value: 86, location: "Sector 22", ...offsetFromPercent(28, 48) },
  { id: 3, x: 39, y: 33, value: 121, location: "Sector 15", ...offsetFromPercent(39, 33) },
  { id: 4, x: 47, y: 56, value: 162, location: "Sector 52", ...offsetFromPercent(47, 56) },
  { id: 5, x: 61, y: 24, value: 211, location: "Sector 62", ...offsetFromPercent(61, 24) },
  { id: 6, x: 73, y: 41, value: 94, location: "Noida Stadium", ...offsetFromPercent(73, 41) },
  { id: 7, x: 82, y: 68, value: 138, location: "Botanical Garden", ...offsetFromPercent(82, 68) }
];

/** Overlay “routes” as thin rotated bars (percent of map frame). */
export const routes = [
  { id: "safe", quality: "safe", top: "58%", left: "6%", width: "78%", rotate: -24 },
  { id: "moderate", quality: "moderate", top: "66%", left: "8%", width: "72%", rotate: -20 },
  { id: "polluted", quality: "polluted", top: "74%", left: "10%", width: "68%", rotate: -16 }
];

const dailyHourlyAqi = [
  82, 78, 74, 71, 69, 76, 88, 102, 118, 128, 136, 142, 140, 135, 130, 126, 124, 122, 120, 116, 110, 100, 92, 86
];

export const trendDataDaily = dailyHourlyAqi.map((aqi, hour) => ({
  time: new Date(2000, 0, 1, hour).toLocaleTimeString("en-US", { hour: "numeric", hour12: true }),
  aqi
}));

const weeklyShort = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weeklyAqi = [84, 96, 118, 141, 133, 120, 134];

export const trendDataWeekly = weeklyShort.map((time, i) => ({
  time,
  aqi: weeklyAqi[i]
}));

export const causes = [
  {
    title: "Traffic",
    share: 80,
    description:
      "Peak-hour congestion increases tailpipe emissions, especially around major intersections and office corridors."
  },
  {
    title: "Construction",
    share: 60,
    description:
      "Open construction activity adds particulate matter from material handling and movement of heavy vehicles."
  },
  {
    title: "Dust",
    share: 55,
    description:
      "Roadside dust and dry weather conditions can elevate PM levels when wind circulation is low."
  }
];
