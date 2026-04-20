import { useEffect, useMemo, useState } from "react";
import Modal from "../components/Modal";
import TrendGraph from "../components/TrendGraph";
import { aqiData, noidaDelhiBounds } from "../data/aqiData";
import { average, getAqiColor, getAqiLabel } from "../utils/aqi";
import MapView from "../mapsrc/components/MapView";
import Controls from "../mapsrc/components/Controls";
import { fetchRoutePointAqi } from "../mapsrc/services/aqi";
import { downsampleRoutePoints, fetchOsrmRoute } from "../mapsrc/services/routing";
import { segmentRouteByAqi } from "../mapsrc/utils/segmentRoute";

const now = new Date();
const glass =
  "rounded-2xl border border-white/10 bg-[rgba(20,20,25,0.7)] backdrop-blur-[10px] shadow-[0_20px_50px_rgba(0,0,0,0.35)]";

const aqiLegend = [
  { label: "0-50", meaning: "Good", color: "#93d67d" },
  { label: "51-100", meaning: "Satisfactory", color: "#4c9a4f" },
  { label: "101-150", meaning: "Moderate", color: "#f29f43" },
  { label: "151-200", meaning: "Poor", color: "#e24b4b" },
  { label: "200+", meaning: "Severe", color: "#7f51c7" }
];

function hashFromId(id) {
  return String(id)
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
}

function buildDailyTrend(point) {
  const base = point?.aqi ?? 150;
  const seed = hashFromId(point?.id ?? "x");
  return Array.from({ length: 24 }, (_, hour) => ({
    time: new Date(2000, 0, 1, hour).toLocaleTimeString("en-US", { hour: "numeric", hour12: true }),
    aqi: Math.max(28, Math.round(base + (12 + (seed % 7)) * Math.sin(hour / 3 + seed / 9) + 8 * Math.cos(hour / 4 + seed / 13)))
  }));
}

function buildWeeklyTrend(dailyTrend, point) {
  const seed = hashFromId(point?.id ?? "x");
  const base = Math.round(average(dailyTrend.map((row) => row.aqi)) ?? point?.aqi ?? 150);
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, idx) => ({
    time: day,
    aqi: Math.max(28, Math.round(base + Math.sin(idx + seed / 11) * 10 + Math.cos(idx / 2 + seed / 17) * 7))
  }));
}

function buildCauses(point) {
  const profile = point?.profile ?? "residential";
  if (profile === "park") {
    return [
      { title: "Regional Haze", share: 35, description: "Background drift from nearby traffic corridors." },
      { title: "Roadside Inflow", share: 25, description: "Intermittent plume movement from perimeter roads." },
      { title: "Dust Resuspension", share: 22, description: "Dry surfaces and movement raise particulate load." },
      { title: "Local Burning", share: 18, description: "Occasional localized burning events." }
    ];
  }
  if (profile === "traffic") {
    return [
      { title: "Traffic Emissions", share: 52, description: "Heavy vehicle density and idling near junctions." },
      { title: "Construction Dust", share: 23, description: "Material movement and exposed surfaces." },
      { title: "Secondary Aerosols", share: 15, description: "Gas-to-particle conversion in stagnant hours." },
      { title: "Generator Use", share: 10, description: "Backup diesel use at peak demand." }
    ];
  }
  return [
    { title: "Mixed Traffic Flow", share: 41, description: "Feeder-road congestion during peak commute windows." },
    { title: "Domestic Fuel Use", share: 22, description: "Localized evening emissions from household sources." },
    { title: "Dust Resuspension", share: 21, description: "Road dust with low wind circulation." },
    { title: "Regional Transport", share: 16, description: "Cross-city transported particulate baseline." }
  ];
}

function resolveFromLocalDataset(name, livePoints) {
  const query = name.trim().toLowerCase();
  if (!query) throw new Error("Empty location");
  const direct = livePoints.find((point) => point.areaName.toLowerCase() === query);
  if (direct) return [direct.lat, direct.lng];
  const partial = livePoints.find((point) => point.areaName.toLowerCase().includes(query));
  if (partial) return [partial.lat, partial.lng];
  throw new Error("Local area not found");
}

async function geocodeLocation(name, livePoints) {
  const local = (() => {
    try {
      return resolveFromLocalDataset(name, livePoints);
    } catch {
      return null;
    }
  })();
  if (local) return local;

  const bbox = `${noidaDelhiBounds.minLng},${noidaDelhiBounds.minLat},${noidaDelhiBounds.maxLng},${noidaDelhiBounds.maxLat}`;
  const query = encodeURIComponent(name);
  const endpoint = `https://nominatim.openstreetmap.org/search?format=json&limit=1&bounded=1&viewbox=${bbox}&q=${query}`;
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error("Geocoding failed");
  const payload = await response.json();
  const first = payload?.[0];
  if (!first?.lat || !first?.lon) throw new Error("Address not found");
  return [Number(first.lat), Number(first.lon)];
}

function DashboardPage() {
  const [mapRef, setMapRef] = useState(null);
  const [viewMode, setViewMode] = useState("aqi");
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [fromLocation, setFromLocation] = useState("Noida Sector 62");
  const [toLocation, setToLocation] = useState("Botanical Garden");
  const [plannerStatus, setPlannerStatus] = useState("Route planner ready.");
  const [routeSegments, setRouteSegments] = useState([]);
  const [showTrendModal, setShowTrendModal] = useState(false);
  const [showCausesModal, setShowCausesModal] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(true);
  const [selectedPoint, setSelectedPoint] = useState(aqiData[0]);
  const [livePoints] = useState(aqiData);

  const coloredPoints = useMemo(
    () => livePoints.map((point) => ({ ...point, color: getAqiColor(point.aqi) })),
    [livePoints]
  );
  const selectedAqi = selectedPoint?.aqi ?? 0;
  const selectedColor = getAqiColor(selectedAqi);
  const cityAverage = Math.round(average(livePoints.map((point) => point.aqi)) ?? 0);
  const trendDaily = useMemo(() => buildDailyTrend(selectedPoint), [selectedPoint]);
  const trendWeekly = useMemo(() => buildWeeklyTrend(trendDaily, selectedPoint), [trendDaily, selectedPoint]);
  const pollutionCauses = useMemo(() => buildCauses(selectedPoint), [selectedPoint]);
  const insight = useMemo(() => {
    if (!routeSegments.length) return "Plan a route to view AQI-segment insight.";
    const cleanerSegments = routeSegments.filter((segment) => segment.label === "Cleaner stretch").length;
    const pollutedSegments = routeSegments.filter((segment) => segment.label === "Polluted stretch").length;
    if (cleanerSegments > pollutedSegments) return "Selected path contains more cleaner stretches than polluted ones.";
    if (pollutedSegments > cleanerSegments) return "Route includes multiple polluted stretches. Consider alternate endpoints.";
    return "Route has a balanced mix of cleaner and moderate stretches.";
  }, [routeSegments]);

  useEffect(() => {
    if (!selectedPoint?.id) return;
    const synced = livePoints.find((point) => point.id === selectedPoint.id);
    if (synced) setSelectedPoint(synced);
  }, [livePoints, selectedPoint?.id]);

  async function handleFindRoute() {
    if (!fromLocation.trim() || !toLocation.trim()) {
      setPlannerStatus("Enter both locations.");
      return;
    }
    try {
      setPlannerStatus("Fetching route...");
      const [fromLatLng, toLatLng] = await Promise.all([
        geocodeLocation(fromLocation, livePoints),
        geocodeLocation(toLocation, livePoints)
      ]);
      const fullRoute = await fetchOsrmRoute(fromLatLng, toLatLng);
      const sampledRoute = downsampleRoutePoints(fullRoute, 10);
      const routeAqi = await fetchRoutePointAqi(sampledRoute, livePoints);
      const segments = segmentRouteByAqi(routeAqi);
      setRouteSegments(segments);
      setViewMode("safe-route");
      setPlannerStatus("Safe route segmented by AQI.");

      if (mapRef) {
        mapRef.fitBounds([fromLatLng, toLatLng], { padding: [70, 70] });
      }
    } catch {
      setRouteSegments([]);
      setPlannerStatus("Unable to compute route. Try known Delhi/Noida locations.");
    }
  }

  return (
    <main className="h-screen overflow-hidden bg-[#0B0F14] text-gray-100">
      <div className="mx-auto h-full w-full max-w-[1200px] px-6 py-4">
        <div className="flex h-full gap-4">
          <section className="relative h-full w-4/5">
            <MapView
              points={coloredPoints}
              selectedPointId={selectedPoint?.id}
              onSelectPoint={setSelectedPoint}
              viewMode={viewMode}
              routeSegments={routeSegments}
              onMapReady={setMapRef}
            />

            <Controls
              viewMode={viewMode}
              onToggleView={() => setViewMode((prev) => (prev === "aqi" ? "safe-route" : "aqi"))}
              plannerOpen={plannerOpen}
              onTogglePlanner={() => setPlannerOpen((prev) => !prev)}
              fromLocation={fromLocation}
              toLocation={toLocation}
              onChangeFrom={setFromLocation}
              onChangeTo={setToLocation}
              onFindRoute={handleFindRoute}
              plannerStatus={plannerStatus}
            />

            <div className={`absolute bottom-4 left-4 z-[930] w-[230px] ${glass} p-3`}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-300">AQI Scale</p>
              <div className="space-y-1.5">
                {aqiLegend.map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-[11px] text-gray-300">
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                      {row.label}
                    </span>
                    <span>{row.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className={`h-full w-1/5 overflow-y-auto ${glass} p-4`}>
            <button
              type="button"
              onClick={() => setPanelCollapsed((prev) => !prev)}
              className="mb-3 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-300"
            >
              <span>Dashboard Panel</span>
              <span>{panelCollapsed ? "Expand" : "Collapse"}</span>
            </button>

            {!panelCollapsed && (
              <div className="space-y-4">
                <div className={`mb-4 ${glass} p-4`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-gray-400">Selected Area</p>
                      <h2 className="text-lg font-semibold">{selectedPoint?.areaName ?? "Noida / Delhi"}</h2>
                      <p className="text-sm text-gray-400">Hyperlocal feed</p>
                    </div>
                    <div className="text-right text-xs text-gray-400">
                      <p>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                      <p>{now.toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <article className={`${glass} p-4`}>
                  <p className="text-sm text-gray-300">AQI</p>
                  <div className="mt-2 flex items-end gap-3">
                    <p className="text-4xl font-bold">{selectedAqi}</p>
                    <p className="pb-1 font-semibold" style={{ color: selectedColor }}>{getAqiLabel(selectedAqi)}</p>
                  </div>
                  <p className="mt-2 text-xs text-gray-400">City average: AQI {cityAverage}</p>
                </article>

                <article className={`${glass} p-4`}>
                  <button type="button" onClick={() => setShowTrendModal(true)} className="mb-3 flex w-full items-center justify-between text-left text-sm font-medium text-gray-100">
                    <span>AQI Trend</span>
                    <span className="text-xs text-gray-400">Daily/Weekly</span>
                  </button>
                  <TrendGraph dailyData={trendDaily} weeklyData={trendWeekly} showToggle height={110} />
                </article>

                <article className={`${glass} p-4`}>
                  <p className="text-sm font-medium text-gray-100">Safe Route Insight</p>
                  <p className="mt-2 text-sm text-gray-300">{insight}</p>
                </article>

                <article className={`${glass} p-4`}>
                  <button type="button" onClick={() => setShowCausesModal(true)} className="mb-3 flex w-full items-center justify-between text-left text-sm font-medium text-gray-100">
                    <span>Primary Causes</span>
                    <span className="text-xs text-gray-400">Details</span>
                  </button>
                  {pollutionCauses.map((cause) => (
                    <div key={cause.title} className="mb-2 last:mb-0">
                      <div className="mb-1 flex justify-between text-xs text-gray-300">
                        <span>{cause.title}</span>
                        <span>{cause.share}%</span>
                      </div>
                      <div className="h-1.5 rounded bg-white/10">
                        <div className="h-full rounded bg-[#6aa884]" style={{ width: `${cause.share}%` }} />
                      </div>
                    </div>
                  ))}
                </article>
              </div>
            )}
          </aside>
        </div>
      </div>

      {showTrendModal && (
        <Modal title="AQI Trend Analysis" onClose={() => setShowTrendModal(false)}>
          <TrendGraph dailyData={trendDaily} weeklyData={trendWeekly} showToggle height={220} />
        </Modal>
      )}

      {showCausesModal && (
        <Modal title="Primary Pollution Causes" onClose={() => setShowCausesModal(false)}>
          <div className="space-y-4">
            {pollutionCauses.map((cause) => (
              <article key={cause.title} className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-[8px]">
                <p className="text-sm font-semibold text-white">{cause.title} ({cause.share}%)</p>
                <p className="mt-2 text-sm text-gray-300">{cause.description}</p>
              </article>
            ))}
          </div>
        </Modal>
      )}
    </main>
  );
}

export default DashboardPage;
