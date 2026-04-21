import { useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import RouteLayer from "./RouteLayer";

function createAqiIcon(point, selectedPointId) {
  const selectedClass = selectedPointId === point.id ? "aqi-marker--selected" : "";
  const html = `<div class="aqi-marker ${selectedClass}" style="--aqi-color:${point.color}" title="${point.areaName} AQI ${point.aqi}"><span class="aqi-marker-core"></span></div>`;
  return L.divIcon({
    html,
    className: "aqi-marker-wrap",
    iconSize: [12, 12],
    iconAnchor: [6, 6]
  });
}

function MapView({
  points,
  selectedPointId,
  onSelectPoint,
  viewMode,
  routeSegments,
  onMapReady
}) {
  const markerPoints = useMemo(() => points ?? [], [points]);

  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1219]">
      <MapContainer
        center={[28.59, 77.33]}
        zoom={11}
        scrollWheelZoom
        className="h-full w-full"
        whenCreated={onMapReady}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {viewMode === "aqi" &&
          markerPoints.map((point) => (
            <Marker
              key={point.id}
              position={[point.lat, point.lng]}
              icon={createAqiIcon(point, selectedPointId)}
              eventHandlers={{ click: () => onSelectPoint(point) }}
            />
          ))}
        {viewMode === "safe-route" && <RouteLayer segments={routeSegments} />}
      </MapContainer>
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_24%_20%,rgba(66,83,131,0.22),transparent_40%),radial-gradient(circle_at_76%_78%,rgba(98,49,134,0.16),transparent_45%)]" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-black/18" />
    </div>
  );
}

export default MapView;
