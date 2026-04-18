import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const axisStyle = { fontSize: 10, fill: "#9ca3af" };
const tickLineStyle = { stroke: "#ffffff33" };

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0];
  return (
    <div className="rounded-lg border border-white/15 bg-[#1a1f2a] px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-white">{label}</p>
      <p className="mt-1 text-gray-300">
        AQI: <span className="font-semibold text-white">{row.value}</span>
      </p>
    </div>
  );
}

function TrendGraph({
  dailyData,
  weeklyData,
  showToggle = false,
  height = 80,
  defaultMode = "daily"
}) {
  const [mode, setMode] = useState(defaultMode);
  const compact = height < 120;

  const data = useMemo(() => {
    const daily = Array.isArray(dailyData) ? dailyData : [];
    const weekly = Array.isArray(weeklyData) ? weeklyData : [];
    if (showToggle && weekly.length) {
      return mode === "daily" ? daily : weekly;
    }
    if (daily.length) return daily;
    return weekly;
  }, [showToggle, weeklyData, dailyData, mode]);

  useEffect(() => {
    console.log("[TrendGraph] series data", { mode, points: data?.length ?? 0, sample: data?.slice?.(0, 3) });
  }, [data, mode]);

  const hasWeekly = Boolean(weeklyData && Array.isArray(weeklyData) && weeklyData.length > 0);
  const chartReady = Array.isArray(data) && data.length > 0;

  return (
    <div className="w-full rounded-xl border border-white/10 bg-[#13161d] p-3">
      {showToggle && hasWeekly && (
        <div className="mb-2 flex gap-2">
          <button
            type="button"
            onClick={() => setMode("daily")}
            className={`rounded-lg px-2.5 py-1 text-xs ${
              mode === "daily"
                ? "bg-white/90 font-medium text-black"
                : "border border-white/15 text-gray-400 hover:bg-white/5"
            }`}
          >
            Daily
          </button>
          <button
            type="button"
            onClick={() => setMode("weekly")}
            className={`rounded-lg px-2.5 py-1 text-xs ${
              mode === "weekly"
                ? "bg-white/90 font-medium text-black"
                : "border border-white/15 text-gray-400 hover:bg-white/5"
            }`}
          >
            Weekly
          </button>
        </div>
      )}
      <div className="w-full min-w-0" style={{ height }}>
        {!chartReady ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-white/15 text-xs text-gray-500">
            No trend data
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 6,
                right: 4,
                left: compact ? -6 : 0,
                bottom: compact ? 2 : 6
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ ...axisStyle, fontSize: compact ? 9 : 10 }}
                tickLine={tickLineStyle}
                axisLine={{ stroke: "#ffffff22" }}
                interval="preserveStartEnd"
                minTickGap={compact ? 16 : 12}
                label={
                  compact
                    ? undefined
                    : {
                        value: mode === "daily" ? "Time" : "Day",
                        position: "insideBottom",
                        offset: -4,
                        fill: "#9ca3af",
                        fontSize: 11
                      }
                }
              />
              <YAxis
                dataKey="aqi"
                tick={{ ...axisStyle, fontSize: compact ? 9 : 10 }}
                tickLine={tickLineStyle}
                axisLine={{ stroke: "#ffffff22" }}
                width={compact ? 28 : 40}
                label={
                  compact
                    ? undefined
                    : {
                        value: "AQI",
                        angle: -90,
                        position: "insideLeft",
                        fill: "#9ca3af",
                        fontSize: 11
                      }
                }
              />
              <Tooltip content={<TrendTooltip />} cursor={{ stroke: "#ffffff33" }} />
              <Line
                type="monotone"
                dataKey="aqi"
                stroke="#43d17a"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "#43d17a", stroke: "#fff", strokeWidth: 1 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default TrendGraph;
