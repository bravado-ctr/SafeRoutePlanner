const OSRM_BASE = "https://router.project-osrm.org/route/v1/driving";

export async function fetchOsrmRoute(startLatLng, endLatLng) {
  const [startLat, startLng] = startLatLng;
  const [endLat, endLng] = endLatLng;
  const coordinates = `${startLng},${startLat};${endLng},${endLat}`;
  const url = `${OSRM_BASE}/${coordinates}?overview=full&geometries=geojson`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Routing request failed");
  }

  const payload = await response.json();
  const firstRoute = payload?.routes?.[0];
  const geometry = firstRoute?.geometry?.coordinates;

  if (!Array.isArray(geometry) || geometry.length < 2) {
    throw new Error("No route geometry available");
  }

  // OSRM is [lng, lat] -> Leaflet expects [lat, lng]
  return geometry.map(([lng, lat]) => [lat, lng]);
}

export function downsampleRoutePoints(latLngPoints, stride = 10) {
  if (!Array.isArray(latLngPoints) || latLngPoints.length <= 2) return latLngPoints ?? [];

  const safeStride = Math.max(8, Math.min(12, stride));
  const sampled = latLngPoints.filter((_, idx) => idx === 0 || idx === latLngPoints.length - 1 || idx % safeStride === 0);

  if (sampled[sampled.length - 1] !== latLngPoints[latLngPoints.length - 1]) {
    sampled.push(latLngPoints[latLngPoints.length - 1]);
  }

  return sampled;
}
