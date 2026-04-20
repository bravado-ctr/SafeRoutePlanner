function distanceSq(a, b) {
  const dLat = a[0] - b.lat;
  const dLng = a[1] - b.lng;
  return dLat * dLat + dLng * dLng;
}

function nearestAqi(latLng, livePoints) {
  let best = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const point of livePoints) {
    const d = distanceSq(latLng, point);
    if (d < bestDist) {
      bestDist = d;
      best = point;
    }
  }
  return best?.aqi ?? 150;
}

export async function fetchRoutePointAqi(routeLatLngPoints, livePoints) {
  if (!Array.isArray(routeLatLngPoints) || routeLatLngPoints.length === 0) return [];
  return routeLatLngPoints.map((latLng) => ({
    latLng,
    aqi: nearestAqi(latLng, livePoints)
  }));
}
