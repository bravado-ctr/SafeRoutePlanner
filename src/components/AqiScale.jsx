import { useState } from "react";

const ranges = [
  { label: "0 - 50 (Good)", color: "#22c55e" },
  { label: "51 - 100 (Satisfactory)", color: "#eab308" },
  { label: "101 - 200 (Moderate)", color: "#f97316" },
  { label: "201 - 300 (Poor)", color: "#ef4444" },
  { label: "301+ (Severe)", color: "#a855f7" }
];

function AqiScale() {
  const [open, setOpen] = useState(false);

  return (
    <div className="absolute bottom-6 left-6 z-30">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="rounded-lg border border-white/20 bg-cardDark px-4 py-2 text-sm font-medium text-white shadow-glow transition hover:bg-white/10"
      >
        AQI Scale {open ? "−" : "+"}
      </button>
      {open && (
        <div className="mt-3 w-64 rounded-xl border border-white/10 bg-cardDark/95 p-4">
          <p className="mb-3 text-sm font-semibold text-white">AQI Ranges</p>
          <div className="space-y-2">
            {ranges.map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-xs text-gray-300">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: item.color, boxShadow: `0 0 12px ${item.color}` }}
                />
                {item.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AqiScale;
