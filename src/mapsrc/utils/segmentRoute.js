function bucketForAqi(aqi) {
  if (aqi <= 100) {
    return { key: "cleaner", color: "#44c06a", label: "Cleaner stretch" };
  }
  if (aqi <= 150) {
    return { key: "moderate", color: "#f0a13f", label: "Moderate stretch" };
  }
  return { key: "polluted", color: "#e25555", label: "Polluted stretch" };
}

export function segmentRouteByAqi(routeSamples) {
  if (!Array.isArray(routeSamples) || routeSamples.length < 2) return [];

  const segments = [];
  let activeBucket = bucketForAqi(routeSamples[0].aqi);
  let activePoints = [routeSamples[0].latLng];
  let aqiValues = [routeSamples[0].aqi];

  for (let i = 1; i < routeSamples.length; i += 1) {
    const sample = routeSamples[i];
    const bucket = bucketForAqi(sample.aqi);
    const sameBucket = bucket.key === activeBucket.key;

    if (!sameBucket && activePoints.length >= 1) {
      activePoints.push(sample.latLng);
      segments.push({
        id: `seg-${segments.length + 1}`,
        points: activePoints,
        color: activeBucket.color,
        label: activeBucket.label,
        meanAqi: Math.round(aqiValues.reduce((acc, value) => acc + value, 0) / aqiValues.length)
      });
      activeBucket = bucket;
      activePoints = [sample.latLng];
      aqiValues = [sample.aqi];
      continue;
    }

    activePoints.push(sample.latLng);
    aqiValues.push(sample.aqi);
  }

  if (activePoints.length > 1) {
    segments.push({
      id: `seg-${segments.length + 1}`,
      points: activePoints,
      color: activeBucket.color,
      label: activeBucket.label,
      meanAqi: Math.round(aqiValues.reduce((acc, value) => acc + value, 0) / aqiValues.length)
    });
  }

  return segments;
}
