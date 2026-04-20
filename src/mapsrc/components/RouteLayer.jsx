import { Polyline, Tooltip } from "react-leaflet";

function segmentStroke(segment, emphasize) {
  return {
    color: segment.color,
    weight: emphasize ? 5 : 8,
    opacity: emphasize ? 0.9 : 0.25,
    lineJoin: "round",
    lineCap: "round",
    className: emphasize ? "route-segment-main route-segment-enter" : "route-segment-outline"
  };
}

function RouteLayer({ segments }) {
  if (!Array.isArray(segments) || segments.length === 0) return null;

  return (
    <>
      {segments.map((segment) => (
        <Polyline key={`${segment.id}-outline`} positions={segment.points} pathOptions={segmentStroke(segment, false)} />
      ))}
      {segments.map((segment) => (
        <Polyline key={segment.id} positions={segment.points} pathOptions={segmentStroke(segment, true)}>
          <Tooltip sticky direction="top" offset={[0, -8]}>
            <span>{segment.label}</span>
          </Tooltip>
        </Polyline>
      ))}
    </>
  );
}

export default RouteLayer;
