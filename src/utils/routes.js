import { average } from "./aqi";

function lerp(start, end, t) {
  return start + (end - start) * t;
}

function haversineMeters(a, b) {
  const earthRadius = 6371000;
  const toRadians = (deg) => (deg * Math.PI) / 180;
  const dLat = toRadians(b[1] - a[1]);
  const dLng = toRadians(b[0] - a[0]);
  const lat1 = toRadians(a[1]);
  const lat2 = toRadians(b[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const x = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * earthRadius * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function nearestAqiForPoint(point, aqiPoints) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const sample of aqiPoints) {
    const distance = haversineMeters(point, [sample.lng, sample.lat]);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = sample;
    }
  }
  return nearest;
}

function makeRouteCoordinates(from, to, bendFactor) {
  const segments = 36;
  const coordinates = [];
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.sqrt(dx * dx + dy * dy) || 1;
  const normalX = -dy / length;
  const normalY = dx / length;
  const bendScale = 0.075 * bendFactor;

  for (let step = 0; step <= segments; step += 1) {
    const t = step / segments;
    const ease = Math.sin(t * Math.PI);
    const sideWave = Math.sin(t * Math.PI * 3.4) * 0.006 * bendFactor;
    const bend = ease * bendScale + sideWave;
    const forwardWave = Math.cos(t * Math.PI * 2.2) * 0.0028 * bendFactor;
    coordinates.push([
      lerp(from[0], to[0], t) + normalX * bend + (dx / length) * forwardWave,
      lerp(from[1], to[1], t) + normalY * bend + (dy / length) * forwardWave
    ]);
  }

  return coordinates;
}

export function buildSafeRoutes(from, to, aqiPoints) {
  const candidates = [
    { id: "route-safe", name: "Cleaner Route", bendFactor: 0.54 },
    { id: "route-balanced", name: "Balanced Route", bendFactor: -0.42 },
    { id: "route-fast", name: "Faster Route", bendFactor: 0.24 }
  ];

  const routeMetrics = candidates.map((route) => {
    const coordinates = makeRouteCoordinates(from, to, route.bendFactor);
    const sampledAqi = coordinates
      .filter((_, idx) => idx % 3 === 0)
      .map((coord) => nearestAqiForPoint(coord, aqiPoints)?.aqi)
      .filter((value) => typeof value === "number");
    const averageAqi = Math.round(average(sampledAqi) ?? 0);
    return { ...route, coordinates, averageAqi };
  });

  const sorted = [...routeMetrics].sort((a, b) => a.averageAqi - b.averageAqi);
  const safestId = sorted[0]?.id;
  const worst = sorted[sorted.length - 1]?.averageAqi ?? sorted[0]?.averageAqi ?? 0;
  const best = sorted[0]?.averageAqi ?? 0;
  const cleanerPercent = worst === 0 ? 0 : Math.max(0, Math.round(((worst - best) / worst) * 100));

  return routeMetrics.map((route) => ({
    ...route,
    type:
      route.averageAqi <= best + 8 ? "safe" : route.averageAqi <= best + 24 ? "moderate" : "polluted",
    isBest: route.id === safestId,
    cleanerPercent
  }));
}
