import { useMemo, useState } from 'react';

interface PassengerChartProps {
  data: number[];
  width?: number;
  height?: number;
}

const PADDING_TOP = 30;
const PADDING_RIGHT = 30;
const PADDING_BOTTOM = 40;
const PADDING_LEFT = 55;

const PEAK_RANGES: [number, number][] = [
  [7, 9],
  [17, 19],
];

export default function PassengerChart({ data, width = 800, height = 300 }: PassengerChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const PLOT_W = width - PADDING_LEFT - PADDING_RIGHT;
  const PLOT_H = height - PADDING_TOP - PADDING_BOTTOM;

  const points = useMemo(() => {
    const maxVal = Math.max(...data, 1);
    return data.map((v, i) => {
      const x = PADDING_LEFT + (i / 23) * PLOT_W;
      const y = PADDING_TOP + PLOT_H - (v / maxVal) * PLOT_H;
      return { x, y, value: v, hour: i };
    });
  }, [data, PLOT_W, PLOT_H]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const baseY = PADDING_TOP + PLOT_H;
    let d = `M ${points[0].x} ${baseY}`;
    points.forEach(p => {
      d += ` L ${p.x} ${p.y}`;
    });
    d += ` L ${points[points.length - 1].x} ${baseY} Z`;
    return d;
  }, [points, PLOT_H]);

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }, [points]);

  const maxVal = Math.max(...data, 1);
  const yTicks = 5;
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) => Math.round((maxVal / yTicks) * i));
  const xTicks = [0, 3, 6, 9, 12, 15, 18, 21];

  return (
    <div className="w-full overflow-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ maxWidth: width }}
      >
        <defs>
          <linearGradient id="passenger-area-teal" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2ec4b6" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#2ec4b6" stopOpacity={0.02} />
          </linearGradient>
        </defs>

        {PEAK_RANGES.map(([start, end]) => {
          const x1 = PADDING_LEFT + (start / 23) * PLOT_W;
          const x2 = PADDING_LEFT + (end / 23) * PLOT_W;
          return (
            <rect
              key={`peak-${start}`}
              x={x1}
              y={PADDING_TOP}
              width={x2 - x1}
              height={PLOT_H}
              fill="#ff8c42"
              opacity={0.12}
              rx={2}
            />
          );
        })}

        {yTickValues.map(v => {
          const y = PADDING_TOP + PLOT_H - (v / maxVal) * PLOT_H;
          return (
            <g key={`y-${v}`}>
              <line
                x1={PADDING_LEFT}
                y1={y}
                x2={width - PADDING_RIGHT}
                y2={y}
                stroke="#3a4d6b"
                strokeOpacity={0.4}
                strokeDasharray="3 3"
              />
              <text
                x={PADDING_LEFT - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#64748b"
              >
                {v}
              </text>
            </g>
          );
        })}

        {xTicks.map(h => {
          const x = PADDING_LEFT + (h / 23) * PLOT_W;
          return (
            <g key={`x-${h}`}>
              <line
                x1={x}
                y1={PADDING_TOP + PLOT_H}
                x2={x}
                y2={PADDING_TOP + PLOT_H + 4}
                stroke="#3a4d6b"
              />
              <text
                x={x}
                y={PADDING_TOP + PLOT_H + 18}
                textAnchor="middle"
                fontSize="10"
                fill="#94a3b8"
              >
                {h}:00
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#passenger-area-teal)" />
        <path
          d={linePath}
          fill="none"
          stroke="#2ec4b6"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {points.map((p, i) => (
          <circle
            key={`pt-${i}`}
            cx={p.x}
            cy={p.y}
            r={hoverIdx === i ? 5 : 3}
            fill="#1a2332"
            stroke="#2ec4b6"
            strokeWidth={hoverIdx === i ? 2.5 : 1.5}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
            style={{ cursor: 'pointer' }}
          />
        ))}

        {hoverIdx !== null && (
          <g pointerEvents="none">
            <line
              x1={points[hoverIdx].x}
              y1={PADDING_TOP}
              x2={points[hoverIdx].x}
              y2={PADDING_TOP + PLOT_H}
              stroke="#2ec4b6"
              strokeDasharray="4 3"
              strokeOpacity={0.4}
            />
            <rect
              x={points[hoverIdx].x - 38}
              y={points[hoverIdx].y - 32}
              width={76}
              height={26}
              rx={4}
              fill="#141c2a"
              stroke="#3a4d6b"
            />
            <text
              x={points[hoverIdx].x}
              y={points[hoverIdx].y - 15}
              textAnchor="middle"
              fontSize="11"
              fill="#e2e8f0"
              fontWeight="bold"
            >
              {hoverIdx}时 {points[hoverIdx].value}人
            </text>
          </g>
        )}

        <text
          x={PADDING_LEFT}
          y={PADDING_TOP - 10}
          fontSize="10"
          fill="#64748b"
        >
          人次
        </text>

        {PEAK_RANGES.map(([s, e]) => (
          <text
            key={`label-${s}`}
            x={PADDING_LEFT + ((s + e) / 2 / 23) * PLOT_W}
            y={PADDING_TOP + 12}
            textAnchor="middle"
            fontSize="10"
            fill="#ff8c42"
            fontWeight="600"
          >
            ☀ 高峰 {s}-{e}
          </text>
        ))}
      </svg>
    </div>
  );
}
