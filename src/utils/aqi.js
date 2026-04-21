export function getAqiBand(aqi) {
  if (aqi <= 50) return "good";
  if (aqi <= 100) return "fair";
  if (aqi <= 150) return "elevated";
  if (aqi <= 200) return "poor";
  return "severe";
}

export function getAqiColor(aqi) {
  const band = getAqiBand(aqi);
  if (band === "good") return "#93d67d";
  if (band === "fair") return "#4c9a4f";
  if (band === "elevated") return "#f29f43";
  if (band === "poor") return "#e24b4b";
  return "#7f51c7";
}

export function getAqiLabel(aqi) {
  const band = getAqiBand(aqi);
  if (band === "good") return "Good";
  if (band === "fair") return "Satisfactory";
  if (band === "elevated") return "Moderately Polluted";
  if (band === "poor") return "Poor";
  return "Severe";
}

export function average(values) {
  if (!Array.isArray(values) || values.length === 0) return null;
  const total = values.reduce((acc, value) => acc + value, 0);
  return total / values.length;
}
