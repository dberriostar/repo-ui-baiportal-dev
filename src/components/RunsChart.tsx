import { useState } from 'react';
import type { DailyRunCount } from '../data/aiopsMonitoring';

interface RunsChartProps {
  data: DailyRunCount[];
  color?: string;
}

interface TooltipState {
  clientX: number;
  clientY: number;
  item: DailyRunCount;
}

const W    = 900;
const H    = 190;
const PAD  = { top: 14, right: 16, bottom: 38, left: 46 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

export function RunsChart({ data, color = '#00A0DD' }: RunsChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-gray-400">
        No data for this period.
      </div>
    );
  }

  const rawMax   = Math.max(...data.map((d) => d.runs));
  const maxVal   = Math.max(Math.ceil(rawMax / 5) * 5, 5);
  const barSlot  = PLOT_W / data.length;
  const barW     = Math.max(barSlot * 0.62, 2);

  // Y-axis: 3 ticks
  const yTicks = [0, Math.round(maxVal / 2), maxVal];

  // X-axis: ~6 evenly spaced labels + always show last
  const step   = Math.max(1, Math.floor(data.length / 6));
  const labelSet = new Set<number>();
  for (let i = 0; i < data.length; i += step) labelSet.add(i);
  labelSet.add(data.length - 1);

  function barY(runs: number) {
    return PAD.top + PLOT_H - (runs / maxVal) * PLOT_H;
  }

  return (
    <div className="relative w-full select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 190 }}>

        {/* Y-axis grid lines + labels */}
        {yTicks.map((tick) => {
          const y = barY(tick);
          return (
            <g key={tick}>
              <line
                x1={PAD.left} y1={y}
                x2={PAD.left + PLOT_W} y2={y}
                stroke={tick === 0 ? '#d1d5db' : '#f3f4f6'}
                strokeWidth={1}
              />
              <text
                x={PAD.left - 10} y={y + 4}
                textAnchor="end" fontSize={11}
                fill="#9ca3af" fontFamily="system-ui,sans-serif"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, i) => {
          const x    = PAD.left + i * barSlot + (barSlot - barW) / 2;
          const bh   = (d.runs / maxVal) * PLOT_H;
          const y    = barY(d.runs);
          const hot  = tooltip?.item.date === d.date;
          return (
            <rect
              key={d.date}
              x={x} y={y}
              width={barW} height={Math.max(bh, 0)}
              fill={color}
              opacity={hot ? 1 : 0.72}
              rx={2}
              style={{ cursor: 'default', transition: 'opacity 0.08s' }}
              onMouseEnter={(e) => setTooltip({ clientX: e.clientX, clientY: e.clientY, item: d })}
              onMouseMove={(e)  => setTooltip((p) => p ? { ...p, clientX: e.clientX, clientY: e.clientY } : null)}
              onMouseLeave={()  => setTooltip(null)}
            />
          );
        })}

        {/* X-axis labels */}
        {data.map((d, i) => {
          if (!labelSet.has(i)) return null;
          const x = PAD.left + i * barSlot + barSlot / 2;
          const label = new Date(d.date + 'T12:00:00Z').toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short',
          });
          return (
            <text
              key={d.date}
              x={x} y={H - 6}
              textAnchor="middle" fontSize={11}
              fill="#9ca3af" fontFamily="system-ui,sans-serif"
            >
              {label}
            </text>
          );
        })}
      </svg>

      {/* Floating tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none bg-bs-navy text-white text-xs px-3 py-2 rounded-md shadow-lg"
          style={{ left: tooltip.clientX + 14, top: tooltip.clientY - 52 }}
        >
          <p className="text-white/60 mb-0.5">
            {new Date(tooltip.item.date + 'T12:00:00Z').toLocaleDateString('en-GB', {
              weekday: 'short', day: 'numeric', month: 'short',
            })}
          </p>
          <p className="font-semibold" style={{ color }}>
            {tooltip.item.runs} runs
          </p>
        </div>
      )}
    </div>
  );
}
