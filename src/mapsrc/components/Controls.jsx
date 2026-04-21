import { Link } from "react-router-dom";

const panelClass =
  "rounded-2xl border border-white/10 bg-[rgba(20,20,25,0.75)] p-3 backdrop-blur-[10px] shadow-[0_16px_40px_rgba(0,0,0,0.35)]";

function Controls({
  viewMode,
  onToggleView,
  plannerOpen,
  onTogglePlanner,
  fromLocation,
  toLocation,
  onChangeFrom,
  onChangeTo,
  onFindRoute,
  plannerStatus
}) {
  return (
    <>
      <div className="absolute left-4 top-4 z-[900] flex items-center gap-2">
        <Link to="/" className="rounded-full border border-white/10 bg-[rgba(20,20,25,0.8)] px-3 py-1.5 text-xs text-gray-200 transition hover:bg-white/15">
          Home
        </Link>
        <button
          type="button"
          onClick={onToggleView}
          className="rounded-full border border-white/10 bg-[rgba(20,20,25,0.8)] px-3 py-1.5 text-xs text-gray-200 transition hover:bg-white/15"
        >
          {viewMode === "aqi" ? "AQI View" : "Safe Route View"}
        </button>
      </div>

      <div className="absolute left-4 top-16 z-[950]">
        {!plannerOpen ? (
          <button
            type="button"
            onClick={onTogglePlanner}
            className="rounded-2xl border border-white/10 bg-[rgba(20,20,25,0.75)] px-4 py-2 text-sm font-medium text-gray-100 backdrop-blur-[10px] transition hover:bg-white/15"
          >
            Plan Route
          </button>
        ) : (
          <div className={`${panelClass} w-[320px]`}>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-300">Route Planner</p>
              <button type="button" onClick={onTogglePlanner} className="rounded-md px-2 py-0.5 text-xs text-gray-400 hover:bg-white/10 hover:text-white">
                Collapse
              </button>
            </div>
            <input
              value={fromLocation}
              onChange={(event) => onChangeFrom(event.target.value)}
              type="text"
              placeholder="From"
              className="mb-2 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/20"
            />
            <input
              value={toLocation}
              onChange={(event) => onChangeTo(event.target.value)}
              type="text"
              placeholder="To"
              className="mb-3 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/20"
            />
            <button
              type="button"
              onClick={onFindRoute}
              className="w-full rounded-lg bg-[#2f5a41] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#3a6f50]"
            >
              Find Safe Route
            </button>
            <p className="mt-2 text-xs text-gray-300">{plannerStatus}</p>
          </div>
        )}
      </div>
    </>
  );
}

export default Controls;
