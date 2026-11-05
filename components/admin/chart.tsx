"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BarChart3,
  Activity,
  Sparkles,
  ArrowUpRight,
  Music,
  Video,
  Image as ImageIcon,
  Calendar,
  Layers,
  Disc3,
  TrendingUp,
} from "lucide-react";

export interface ChartDataItem {
  name: string;
  total: number;
  href?: string;
  subtitle?: string;
}

const PALETTE = [
  {
    id: "grad-magenta",
    start: "#fe2cfe",
    end: "#9333ea",
    lightBg: "#fdf4ff",
    border: "#f0abfc",
    text: "#a21caf",
    icon: Music,
    defaultHref: "/admin/music",
  },
  {
    id: "grad-blue",
    start: "#3b82f6",
    end: "#4f46e5",
    lightBg: "#eff6ff",
    border: "#bfdbfe",
    text: "#1d4ed8",
    icon: Video,
    defaultHref: "/admin/videos",
  },
  {
    id: "grad-violet",
    start: "#a855f7",
    end: "#6d28d9",
    lightBg: "#faf5ff",
    border: "#ddd6fe",
    text: "#6d28d9",
    icon: ImageIcon,
    defaultHref: "/admin/media",
  },
  {
    id: "grad-emerald",
    start: "#10b981",
    end: "#059669",
    lightBg: "#ecfdf5",
    border: "#a7f3d0",
    text: "#047857",
    icon: Calendar,
    defaultHref: "/admin/events",
  },
  {
    id: "grad-amber",
    start: "#f59e0b",
    end: "#ea580c",
    lightBg: "#fffbeb",
    border: "#fde68a",
    text: "#b45309",
    icon: Disc3,
    defaultHref: "/admin/galleries",
  },
  {
    id: "grad-rose",
    start: "#ec4899",
    end: "#be185d",
    lightBg: "#fdf2f8",
    border: "#fbcfe8",
    text: "#be185d",
    icon: Layers,
    defaultHref: "/admin/pages",
  },
];

function getHrefForName(name: string, fallback: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("música") || lower.includes("musica")) return "/admin/music";
  if (lower.includes("video")) return "/admin/videos";
  if (lower.includes("foto") || lower.includes("archivo")) return "/admin/media";
  if (lower.includes("concierto") || lower.includes("gira")) return "/admin/events";
  if (lower.includes("galer")) return "/admin/galleries";
  if (lower.includes("página") || lower.includes("pagina")) return "/admin/pages";
  return fallback;
}

export default function ContentChart({ data }: { data: ChartDataItem[] }) {
  const [chartMode, setChartMode] = useState<"bars" | "wave">("bars");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const totalAssets = data.reduce((acc, item) => acc + (item.total || 0), 0);
  const maxVal = Math.max(...data.map((d) => d.total || 0), 1);

  // Enrich items with palette & percentages
  const enriched = data.map((item, idx) => {
    const theme = PALETTE[idx % PALETTE.length];
    const pct = totalAssets > 0 ? Math.round((item.total / totalAssets) * 100) : 0;
    return {
      ...item,
      idx,
      theme,
      pct,
      href: item.href || getHrefForName(item.name, theme.defaultHref),
    };
  });

  const topCategory = [...enriched].sort((a, b) => b.total - a.total)[0];

  return (
    <div
      className="content-chart studio-analytics-wrapper"
      role="img"
      aria-label={data.map((d) => `${d.name}: ${d.total}`).join(", ")}
    >
      {/* Top Interactive Analytics Header */}
      <div className="analytics-studio-topbar">
        <div className="analytics-kpi-strip">
          <div className="analytics-kpi-pill primary-kpi">
            <span className="kpi-orb">
              <TrendingUp size={16} />
            </span>
            <div>
              <span className="kpi-label">ACTIVOS TOTALES EN WEB</span>
              <strong className="kpi-value">{totalAssets} elementos</strong>
            </div>
          </div>

          {topCategory && (
            <div className="analytics-kpi-pill">
              <span
                className="kpi-dot"
                style={{ background: topCategory.theme.start }}
              />
              <div>
                <span className="kpi-label">MÓDULO LÍDER</span>
                <strong className="kpi-value">
                  {topCategory.name} ({topCategory.total})
                </strong>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Mode Switcher */}
        <div className="analytics-mode-switcher">
          <button
            type="button"
            className={`analytics-mode-btn ${chartMode === "bars" ? "active" : ""}`}
            onClick={() => setChartMode("bars")}
          >
            <BarChart3 size={14} />
            <span>Barras Estudio</span>
          </button>
          <button
            type="button"
            className={`analytics-mode-btn ${chartMode === "wave" ? "active" : ""}`}
            onClick={() => setChartMode("wave")}
          >
            <Activity size={14} />
            <span>Onda Dinámica</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid: Chart Canvas + Interactive Breakdown Cards */}
      <div className="analytics-studio-grid">
        {/* Left: Gradient Chart Canvas */}
        <div className="analytics-chart-stage">
          <ResponsiveContainer width="100%" height={290}>
            {chartMode === "bars" ? (
              <BarChart
                data={enriched}
                margin={{ top: 18, right: 16, left: -12, bottom: 6 }}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <defs>
                  {PALETTE.map((p) => (
                    <linearGradient
                      key={p.id}
                      id={p.id}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor={p.start} stopOpacity={1} />
                      <stop offset="100%" stopColor={p.end} stopOpacity={0.88} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="rgba(148, 163, 184, 0.22)"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fontWeight: 700,
                    fill: "#334155",
                  }}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fontWeight: 600,
                    fill: "#64748b",
                  }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(217, 70, 239, 0.06)", radius: 12 }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const item = payload[0].payload as (typeof enriched)[number];
                    return (
                      <div className="analytics-glass-tooltip">
                        <div className="tooltip-top">
                          <span
                            className="tooltip-color-dot"
                            style={{ background: item.theme.start }}
                          />
                          <strong>{item.name}</strong>
                        </div>
                        <div className="tooltip-metric">
                          <span className="tooltip-big-num">{item.total}</span>
                          <span className="tooltip-unit">
                            registros ({item.pct}% del total)
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="total"
                  name="Registros"
                  radius={[14, 14, 6, 6]}
                  maxBarSize={58}
                  animationDuration={900}
                >
                  {enriched.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={`url(#${entry.theme.id})`}
                      opacity={
                        activeIndex === null || activeIndex === index ? 1 : 0.45
                      }
                      onMouseEnter={() => setActiveIndex(index)}
                    />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <AreaChart
                data={enriched}
                margin={{ top: 18, right: 18, left: -12, bottom: 6 }}
              >
                <defs>
                  <linearGradient id="studioWaveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fe2cfe" stopOpacity={0.45} />
                    <stop offset="55%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="rgba(148, 163, 184, 0.22)"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fontWeight: 700,
                    fill: "#334155",
                  }}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fontWeight: 600,
                    fill: "#64748b",
                  }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const item = payload[0].payload as (typeof enriched)[number];
                    return (
                      <div className="analytics-glass-tooltip">
                        <div className="tooltip-top">
                          <span
                            className="tooltip-color-dot"
                            style={{ background: item.theme.start }}
                          />
                          <strong>{item.name}</strong>
                        </div>
                        <div className="tooltip-metric">
                          <span className="tooltip-big-num">{item.total}</span>
                          <span className="tooltip-unit">
                            registros ({item.pct}% del total)
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#d946ef"
                  strokeWidth={3.5}
                  fill="url(#studioWaveFill)"
                  dot={{
                    r: 6,
                    fill: "#ffffff",
                    stroke: "#d946ef",
                    strokeWidth: 3,
                  }}
                  activeDot={{
                    r: 8,
                    fill: "#fe2cfe",
                    stroke: "#ffffff",
                    strokeWidth: 3,
                  }}
                  animationDuration={900}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Right: Interactive Category Breakdown Progress Cards */}
        <div className="analytics-breakdown-list">
          {enriched.map((item, idx) => {
            const Icon = item.theme.icon;
            const barWidth = Math.max(
              Math.round((item.total / maxVal) * 100),
              item.total > 0 ? 12 : 4,
            );
            const isHovered = activeIndex === idx;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`analytics-metric-row ${isHovered ? "is-highlighted" : ""}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div
                  className="metric-row-icon"
                  style={{
                    background: `linear-gradient(135deg, ${item.theme.start}, ${item.theme.end})`,
                  }}
                >
                  <Icon size={16} />
                </div>

                <div className="metric-row-main">
                  <div className="metric-row-top">
                    <strong className="metric-row-name">{item.name}</strong>
                    <div className="metric-row-numbers">
                      <span
                        className="metric-row-count"
                        style={{ color: item.theme.text }}
                      >
                        {item.total}
                      </span>
                      <span className="metric-row-pct">{item.pct}%</span>
                    </div>
                  </div>

                  <div className="metric-progress-track">
                    <div
                      className="metric-progress-fill"
                      style={{
                        width: `${barWidth}%`,
                        background: `linear-gradient(90deg, ${item.theme.start}, ${item.theme.end})`,
                      }}
                    />
                  </div>
                </div>

                <ArrowUpRight size={15} className="metric-row-arrow" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
