"use client";
import { useId } from "react";

/* ── 1. Semi-Circle SVG Gauge (Acceptance, Yield, Graduation, Retention, Intl) ── */
export function SemiGauge({
  pct,
  label,
  sub,
  tone = "blue",
}: {
  pct: number;
  label: string;
  sub?: string;
  tone?: "blue" | "emerald" | "indigo";
}) {
  const clamped = Math.min(100, Math.max(0.8, pct));
  const r = 46;
  const halfC = Math.PI * r;
  const dash = (clamped / 100) * halfC;
  const display = pct < 10 ? pct.toFixed(1) + "%" : Math.round(pct) + "%";
  return (
    <div className={"ud-gauge is-" + tone} aria-label={`${label}: ${display}`}>
      <svg viewBox="0 0 116 66" width="116" height="66" aria-hidden="true">
        <path
          className="ud-gauge-track"
          d="M 12 58 A 46 46 0 0 1 104 58"
        />
        <path
          className="ud-gauge-fill"
          d="M 12 58 A 46 46 0 0 1 104 58"
          strokeDasharray={`${dash} ${halfC + 4}`}
        />
      </svg>
      <div className="ud-gauge-val">
        <strong>{display}</strong>
        <span>{label}</span>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

/* ── 2. Smooth Gaussian Bell-Curve Test Score Area Chart (SAT / ACT) ───────── */
export function BellCurveScore({
  test,
  low,
  high,
  min,
  max,
  you,
  subtitle,
}: {
  test: string;
  low: number;
  high: number;
  min: number;
  max: number;
  you?: number | null;
  subtitle?: string;
}) {
  const clipId = useId();
  const gradId = useId();
  const W = 280;
  const H = 108;
  const padX = 12;
  const baseY = 86;
  const peakH = 66;

  // Build bell curve centered at midpoint of [low, high], sigma calibrated so 25th-75th spans middle ~1.35σ
  const mid = (low + high) / 2;
  const spread = Math.max((high - low) / 1.35, (max - min) * 0.06);
  const viewMin = Math.max(min, Math.floor((low - spread * 2.4) / 10) * 10);
  const viewMax = max;
  const toX = (v: number) =>
    padX + (Math.min(viewMax, Math.max(viewMin, v)) - viewMin) / Math.max(1, viewMax - viewMin) * (W - padX * 2);

  const pts: [number, number][] = [];
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const v = viewMin + ((viewMax - viewMin) * i) / N;
    const z = (v - mid) / spread;
    const y = baseY - peakH * Math.exp(-0.5 * z * z);
    pts.push([toX(v), y]);
  }
  const linePath = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${pts[pts.length - 1][0].toFixed(1)},${baseY} L${pts[0][0].toFixed(1)},${baseY} Z`;

  const xLow = toX(low);
  const xHigh = toX(high);
  const xYou = you != null && you >= min && you <= max ? toX(you) : null;
  const youStatus =
    you == null ? null : you >= high ? "above" : you >= low ? "within" : "below";

  return (
    <div className="ud-bell-card">
      <div className="ud-bell-head">
        <div>
          <span className="ud-bell-kicker">{test} middle 50%</span>
          <strong className="ud-bell-range">{low}–{high}</strong>
        </div>
        {you != null && youStatus && (
          <span className={"ud-you-pill is-" + youStatus}>
            You: {you}
          </span>
        )}
      </div>
      {subtitle && <p className="ud-bell-sub">{subtitle}</p>}

      <svg viewBox={`0 0 ${W} ${H}`} className="ud-bell-svg" role="img" aria-label={`${test} middle 50% range ${low} to ${high}`}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ud-sky)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--ud-sky)" stopOpacity="0.04" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect x={xLow} y="0" width={Math.max(2, xHigh - xLow)} height={baseY} />
          </clipPath>
        </defs>

        {/* Full curve faint backdrop */}
        <path d={areaPath} fill="var(--ud-sky)" fillOpacity="0.07" />
        {/* Middle 50% shaded area */}
        <path d={areaPath} fill={`url(#${gradId})`} clipPath={`url(#${clipId})`} />
        {/* Smooth top curve */}
        <path d={linePath} fill="none" stroke="var(--ud-sky)" strokeWidth="2.2" strokeLinecap="round" />

        {/* 25th & 75th vertical guide lines */}
        <line x1={xLow} y1="18" x2={xLow} y2={baseY} stroke="var(--ud-sky)" strokeWidth="1.25" strokeDasharray="3 3" strokeOpacity="0.7" />
        <line x1={xHigh} y1="18" x2={xHigh} y2={baseY} stroke="var(--ud-sky)" strokeWidth="1.25" strokeDasharray="3 3" strokeOpacity="0.7" />

        {/* Baseline */}
        <line x1={padX} y1={baseY} x2={W - padX} y2={baseY} stroke="var(--ud-line-strong)" strokeWidth="1" />

        {/* Live "You" vertical pin */}
        {xYou != null && (
          <g className={"ud-bell-you is-" + youStatus}>
            <line x1={xYou} y1="10" x2={xYou} y2={baseY} stroke="currentColor" strokeWidth="2" />
            <circle cx={xYou} cy="12" r="4" fill="currentColor" />
          </g>
        )}

        {/* Axis labels */}
        <text x={xLow} y={baseY + 15} textAnchor="middle" className="ud-bell-tick is-bold">{low}</text>
        <text x={xHigh} y={baseY + 15} textAnchor="middle" className="ud-bell-tick is-bold">{high}</text>
        {Math.abs(W - padX - xHigh) > 26 && (
          <text x={W - padX} y={baseY + 15} textAnchor="end" className="ud-bell-tick">{max}</text>
        )}
      </svg>
    </div>
  );
}

/* ── 3. 40-Person Admissions Pictogram (Enrolled / Admitted / Not admitted) ─ */
export function PictogramFunnel({
  applicants,
  admitted,
  enrolled,
}: {
  applicants: number;
  admitted: number;
  enrolled?: number | null;
}) {
  const TOTAL = 40;
  const enrCount = enrolled && applicants > 0 ? Math.max(1, Math.round((enrolled / applicants) * TOTAL)) : 0;
  const admTotal = applicants > 0 ? Math.max(enrCount || 1, Math.round((admitted / applicants) * TOTAL)) : 0;
  const admOnlyCount = Math.max(0, admTotal - enrCount);
  const notAdmitted = Math.max(0, applicants - admitted);
  const admittedNotEnrolled = enrolled != null ? Math.max(0, admitted - enrolled) : null;

  const slots = Array.from({ length: TOTAL }, (_, i) => {
    if (i < enrCount) return "enrolled";
    if (i < enrCount + admOnlyCount) return "admitted";
    return "rejected";
  });

  return (
    <div className="ud-picto">
      <div className="ud-picto-grid" aria-hidden="true">
        {slots.map((kind, i) => (
          <svg key={i} viewBox="0 0 16 22" width="15" height="21" className={"ud-person is-" + kind}>
            <circle cx="8" cy="4.2" r="3.1" />
            <path d="M3 10.5C3 8.8 4.4 8 6 8h4c1.6 0 3 .8 3 2.5v4.2a1.3 1.3 0 0 1-1.3 1.3h-.9v4.2a1.2 1.2 0 0 1-1.2 1.2H6.4a1.2 1.2 0 0 1-1.2-1.2V16h-.9A1.3 1.3 0 0 1 3 14.7v-4.2Z" />
          </svg>
        ))}
      </div>
      <div className="ud-picto-legend">
        {enrolled != null && (
          <span>
            <i className="is-enrolled" />
            Enrolled <b>{enrolled.toLocaleString("en-US")}</b>
          </span>
        )}
        {admittedNotEnrolled != null && admittedNotEnrolled > 0 ? (
          <span>
            <i className="is-admitted" />
            Admitted, not enrolled <b>{admittedNotEnrolled.toLocaleString("en-US")}</b>
          </span>
        ) : (
          <span>
            <i className="is-admitted" />
            Admitted <b>{admitted.toLocaleString("en-US")}</b>
          </span>
        )}
        <span>
          <i className="is-rejected" />
          Not admitted <b>{notAdmitted.toLocaleString("en-US")}</b>
        </span>
      </div>
    </div>
  );
}

/* ── 4. Multi-Segment SVG Donut (Costs & Student Body Demographics) ──────── */
export type DonutSlice = {
  label: string;
  value: number;
  display: string;
  color: string;
};

export function SegmentedDonut({
  slices,
  centerValue,
  centerLabel,
}: {
  slices: DonutSlice[];
  centerValue?: string;
  centerLabel?: string;
}) {
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
  const r = 56;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="ud-sdonut">
      <svg viewBox="0 0 144 144" width="144" height="144" aria-hidden="true">
        <circle cx="72" cy="72" r={r} fill="none" stroke="var(--ud-line)" strokeWidth="18" />
        {slices.map((s) => {
          const frac = Math.max(0, s.value) / total;
          const len = Math.max(0, frac * c - (slices.length > 1 ? 2 : 0));
          const dashOffset = -offset;
          offset += frac * c;
          return (
            <circle
              key={s.label}
              cx="72"
              cy="72"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="18"
              strokeDasharray={`${len} ${c}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 72 72)"
            />
          );
        })}
      </svg>
      {(centerValue || centerLabel) && (
        <div className="ud-sdonut-center">
          {centerValue && <strong>{centerValue}</strong>}
          {centerLabel && <span>{centerLabel}</span>}
        </div>
      )}
    </div>
  );
}
