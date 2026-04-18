import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import AqiScale from "../components/AqiScale";
import Modal from "../components/Modal";
import TrendGraph from "../components/TrendGraph";
import { aqiPoints, causes, routes, trendDataDaily, trendDataWeekly } from "../data/mockData";

function FixMapSize() {
  const map = useMap();

  useEffect(() => {
    const run = () => map.invalidateSize();
    const t = window.setTimeout(run, 100);
    window.addEventListener("resize", run);
    const parent = map.getContainer().parentElement;
    const ro = parent ? new ResizeObserver(run) : null;
    if (parent) ro.observe(parent);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", run);
      ro?.disconnect();
    };
  }, [map]);

  return null;
}


delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

const NOIDA_CENTER = [28.6139, 77.2090];
const MAP_ZOOM = 12;
const now = new Date();

function markerColorForAqi(aqi) {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#eab308";
  if (aqi <= 200) return "#f97316";
  if (aqi <= 300) return "#ef4444";
  return "#a855f7";
}

function createAqiDivIcon(aqi) {
  const color = markerColorForAqi(aqi);
  const neon =
    `0 0 4px #fff,0 0 10px ${color},0 0 22px ${color},0 0 36px ${color}99,inset 0 0 10px ${color}cc`;
  return L.divIcon({
    html: `<div style="width:22px;height:22px;display:flex;align-items:center;justify-content:center;background:transparent;border:none;">
      <div style="width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 32% 32%,rgba(255,255,255,0.95),${color});border:1px solid rgba(255,255,255,0.9);box-shadow:${neon}"></div>
    </div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -10]
  });
}

function getAqiColor(aqi) {
  return markerColorForAqi(aqi);
}

function getAqiLabel(aqi) {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderate";
  if (aqi <= 300) return "Poor";
  return "Severe";
}

function routeLineColor(quality) {
  if (quality === "safe") return "#43d17a";
  if (quality === "moderate") return "#ff9f43";
  return "#ff5f6d";
}

function DashboardPage() {
  const [viewMode, setViewMode] = useState("aqi");
  const [showPlanner, setShowPlanner] = useState(false);
  const [showTrendModal, setShowTrendModal] = useState(false);
  const [showCausesModal, setShowCausesModal] = useState(false);

  const mainAqi = 134;
  const mainColor = getAqiColor(mainAqi);

  const safeAqiPoints = Array.isArray(aqiPoints)
    ? aqiPoints.filter(
        (p) =>
          p &&
          typeof p.lat === "number" &&
          typeof p.lng === "number" &&
          !Number.isNaN(p.lat) &&
          !Number.isNaN(p.lng)
      )
    : [];

  const safeRoutes = Array.isArray(routes) ? routes : [];

  return (
    <main className="h-screen overflow-hidden bg-bgDark text-white">
      <div className="flex h-full">
        <section className="relative h-full w-4/5 border-r border-white/10 bg-[#12151c]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(166,108,255,0.15),transparent_35%),radial-gradient(circle_at_75%_35%,rgba(67,209,122,0.12),transparent_30%),radial-gradient(circle_at_45%_85%,rgba(255,95,109,0.1),transparent_25%)]" />
          <div className="absolute inset-0 m-6 rounded-3xl border border-white/10 bg-[#11151b]/90 p-4">
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d1016]">
              <div className="absolute inset-0 z-0">
                <MapContainer
                  center={NOIDA_CENTER}
                  zoom={MAP_ZOOM}
                  className="h-full w-full"
                  scrollWheelZoom
                >
                  <FixMapSize />
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  />
                  {viewMode === "aqi" &&
                    safeAqiPoints.map((point) => (
                      <Marker
                        key={point.id}
                        position={[point.lat, point.lng]}
                        icon={createAqiDivIcon(point.value)}
                      >
                        <Popup>
                          <div className="text-gray-900">
                            <p className="font-semibold">{point.location}</p>
                            <p className="text-sm">AQI {point.value}</p>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                </MapContainer>
              </div>

              <div className="absolute left-4 top-4 z-30 flex items-start gap-3">
                <Link to="/" className="rounded-lg border border-white/20 bg-cardDark px-4 py-2 text-sm text-white transition hover:bg-white/10">
                  ← Home
                </Link>
                <div className="relative">
                  <button type="button" onClick={() => setShowPlanner((prev) => !prev)} className="rounded-lg border border-white/20 bg-cardDark px-4 py-2 text-sm text-white transition hover:bg-white/10">
                    Route Planner
                  </button>
                  {showPlanner && (
                    <div className="absolute mt-2 w-72 rounded-xl border border-white/10 bg-cardDark/95 p-4 shadow-soft">
                      <input type="text" placeholder="From" className="mb-2 w-full rounded-lg border border-white/20 bg-[#141922] px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500" />
                      <input type="text" placeholder="To" className="mb-3 w-full rounded-lg border border-white/20 bg-[#141922] px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500" />
                      <button type="button" className="w-full rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black">Find Safe Route</button>
                    </div>
                  )}
                </div>
              </div>

              <div className="absolute right-4 top-4 z-30">
                <button
                  type="button"
                  onClick={() =>
                    setViewMode((prev) => {
                      const next = prev === "aqi" ? "safe-route" : "aqi";
                      console.log("[Dashboard] viewMode toggle", { from: prev, to: next });
                      return next;
                    })
                  }
                  className="rounded-lg border border-white/20 bg-cardDark px-4 py-2 text-sm transition hover:bg-white/10"
                >
                  {viewMode === "aqi" ? "Safe Route View" : "AQI View"}
                </button>
              </div>

              {viewMode !== "aqi" &&
                safeRoutes.map((route) => {
                  if (!route?.id) return null;
                  const lineColor = routeLineColor(route.quality);
                  return (
                    <div
                      key={route.id}
                      className="pointer-events-none absolute z-20 h-[2px] rounded-full"
                      style={{
                        top: route.top,
                        left: route.left,
                        width: route.width,
                        transform: `rotate(${typeof route.rotate === "number" ? route.rotate : 0}deg)`,
                        transformOrigin: "0 50%",
                        backgroundColor: lineColor,
                        boxShadow: `0 0 10px ${lineColor}, 0 0 22px ${lineColor}aa, 0 0 34px ${lineColor}66`
                      }}
                    />
                  );
                })}

              <AqiScale />
            </div>
          </div>
        </section>

        <aside className="relative z-30 h-full w-1/5 overflow-y-auto bg-cardDark p-4">
          <div className="mb-4 rounded-xl border border-white/10 bg-[#141922] p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-400">City</p>
                <h2 className="text-xl font-semibold">Noida</h2>
                <p className="text-sm text-gray-400">Sector 62</p>
              </div>
              <div className="text-right text-xs text-gray-400">
                <p>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                <p>{now.toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <article className="rounded-xl border border-white/10 bg-[#141922] p-4">
              <p className="text-sm text-gray-400">AQI</p>
              <div className="mt-2 flex items-end gap-3">
                <p className="text-4xl font-bold">{mainAqi}</p>
                <p style={{ color: mainColor }} className="pb-1 font-semibold">{getAqiLabel(mainAqi)}</p>
              </div>
            </article>

            <article className="rounded-xl border border-white/10 bg-[#141922] p-4">
              <button type="button" onClick={() => setShowTrendModal(true)} className="mb-3 flex w-full items-center justify-between text-left">
                <span className="text-sm text-gray-300">AQI Trend</span>
                <span className="text-xs text-gray-500">Expand</span>
              </button>
              <TrendGraph dailyData={trendDataDaily ?? []} height={100} />
            </article>

            <article className="rounded-xl border border-white/10 bg-[#141922] p-4">
              <p className="text-sm text-gray-400">Best Time</p>
              <p className="mt-2 text-base font-medium text-white">6 AM - 9 AM → Cleaner air</p>
            </article>

            <article className="rounded-xl border border-white/10 bg-[#141922] p-4">
              <button type="button" onClick={() => setShowCausesModal(true)} className="mb-3 flex w-full items-center justify-between text-left">
                <span className="text-sm text-gray-300">Primary Causes</span>
                <span className="text-xs text-gray-500">Details</span>
              </button>
              <div className="space-y-2">
                {causes.map((cause) => (
                  <div key={cause.title}>
                    <div className="mb-1 flex justify-between text-xs text-gray-300">
                      <span>{cause.title}</span>
                      <span>{cause.share}%</span>
                    </div>
                    <div className="h-1.5 rounded bg-white/10">
                      <div className="h-full rounded bg-white/60" style={{ width: `${cause.share}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </aside>
      </div>

      {showTrendModal && (
        <Modal title="AQI Trend Analysis" onClose={() => setShowTrendModal(false)}>
          <TrendGraph
            dailyData={trendDataDaily ?? []}
            weeklyData={trendDataWeekly ?? []}
            showToggle
            height={220}
          />
          <p className="mt-4 text-sm text-gray-300">Mock trend data helps visualize how AQI shifts through time windows and supports safer planning decisions.</p>
        </Modal>
      )}

      {showCausesModal && (
        <Modal title="Primary Pollution Causes" onClose={() => setShowCausesModal(false)}>
          <div className="space-y-4">
            {causes.map((cause) => (
              <article key={cause.title} className="rounded-xl border border-white/10 bg-[#141922] p-4">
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
