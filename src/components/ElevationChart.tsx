"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useI18n } from "@/lib/i18n";
import type { ElevationProfile } from "@/lib/types";

interface ElevationChartProps {
  correct: ElevationProfile;
  guess?: ElevationProfile | null;
  className?: string;
}

function mergeProfiles(
  correct: ElevationProfile,
  guess?: ElevationProfile | null
) {
  const n = correct.samples.length;
  return correct.samples.map((s, i) => {
    const t = n <= 1 ? 0 : i / (n - 1);
    let guessElevation: number | null = null;
    if (guess && guess.samples.length > 0) {
      const gi = Math.min(
        guess.samples.length - 1,
        Math.round(t * (guess.samples.length - 1))
      );
      guessElevation = guess.samples[gi].elevationM;
    }
    return {
      distanceKm: Number(s.distanceKm.toFixed(1)),
      correct: Math.round(s.elevationM),
      guess: guessElevation !== null ? Math.round(guessElevation) : null,
    };
  });
}

export default function ElevationChart({
  correct,
  guess,
  className = "",
}: ElevationChartProps) {
  const { t } = useI18n();
  const data = mergeProfiles(correct, guess);
  const allVals = data.flatMap((d) =>
    [d.correct, d.guess].filter((v): v is number => v !== null)
  );
  const yMin = Math.min(0, ...allVals) - 50;
  const yMax = Math.max(0, ...allVals) + 100;

  return (
    <div className={`h-full w-full min-h-0 ${className}`}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 12, right: 16, left: 8, bottom: 8 }}
        >
          <CartesianGrid stroke="#e6ebe8" strokeDasharray="3 3" />
          <XAxis
            dataKey="distanceKm"
            tick={{ fill: "#3f4945", fontSize: 11 }}
            tickLine={{ stroke: "#c5cbc7" }}
            axisLine={{ stroke: "#c5cbc7" }}
            unit=" km"
          />
          <YAxis
            domain={[yMin, yMax]}
            tick={{ fill: "#3f4945", fontSize: 11 }}
            tickLine={{ stroke: "#c5cbc7" }}
            axisLine={{ stroke: "#c5cbc7" }}
            unit=" m"
            width={56}
          />
          <Tooltip
            contentStyle={{
              background: "#ffffff",
              border: "1px solid #dfe5e1",
              borderRadius: 16,
              fontSize: 12,
              boxShadow: "0 2px 8px rgba(26,28,27,0.08)",
            }}
            labelStyle={{ color: "#3f4945" }}
            formatter={(value, name) => {
              const label =
                name === "correct"
                  ? t("correct")
                  : name === "guess"
                    ? t("yours")
                    : String(name);
              return [`${value} m`, label];
            }}
            labelFormatter={(label) => `${label} km`}
          />
          <ReferenceLine
            y={0}
            stroke="#0b6b4f"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
          <Area
            type="monotone"
            dataKey="correct"
            stroke="#0b6b4f"
            fill="#c8f0df"
            strokeWidth={2.5}
            name="correct"
            isAnimationActive={false}
          />
          {guess && (
            <Line
              type="monotone"
              dataKey="guess"
              stroke="#c2410c"
              strokeWidth={2.5}
              strokeOpacity={0.95}
              dot={false}
              name="guess"
              isAnimationActive={false}
              connectNulls
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
