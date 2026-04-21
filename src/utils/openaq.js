import { average } from "./aqi";

function extractPm25Value(item) {
  if (!item?.parameters || !Array.isArray(item.parameters)) return null;
  const pm25 = item.parameters.find((entry) => entry?.name === "pm25");
  if (!pm25?.lastValue || Number.isNaN(pm25.lastValue)) return null;
  return pm25.lastValue;
}

function pm25ToAqi(pm25) {
  if (pm25 <= 12) return 50;
  if (pm25 <= 35.4) return 100;
  if (pm25 <= 55.4) return 150;
  if (pm25 <= 150.4) return 200;
  if (pm25 <= 250.4) return 300;
  return 320;
}

export async function fetchOpenAqBaseAqi(apiKey) {
  const headers = apiKey ? { "X-API-Key": apiKey } : {};
  const endpoints = [
    "https://api.openaq.org/v3/locations?limit=40&country=IN&city=Delhi",
    "https://api.openaq.org/v3/locations?limit=20&country=IN&city=Noida"
  ];
  const responses = await Promise.all(endpoints.map((endpoint) => fetch(endpoint, { headers })));
  responses.forEach((response) => {
    if (!response.ok) throw new Error(`OpenAQ request failed: ${response.status}`);
  });

  const payloads = await Promise.all(responses.map((response) => response.json()));
  const rows = payloads.flatMap((payload) => (Array.isArray(payload?.results) ? payload.results : []));
  const pmValues = rows.map(extractPm25Value).filter((value) => typeof value === "number");
  const pmAverage = average(pmValues);

  if (!pmAverage) {
    throw new Error("OpenAQ payload did not include PM2.5 values");
  }

  return Math.max(120, Math.min(300, Math.round(pm25ToAqi(pmAverage))));
}
