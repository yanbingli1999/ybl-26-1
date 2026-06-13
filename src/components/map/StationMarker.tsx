import { useState } from 'react';
import type { Station } from '../../types';

interface StationMarkerProps {
  station: Station;
  onClick?: (station: Station) => void;
  highlight?: boolean;
  drawing?: boolean;
}

export function StationMarker({ station, onClick, highlight, drawing }: StationMarkerProps) {
  const [hovered, setHovered] = useState(false);

  const getPassengerFill = (count: number) => {
    if (count >= 20) return '#ef4444dd';
    if (count >= 5) return '#ff8c42cc';
    return '#fbbf2499';
  };

  const getPassengerStroke = (count: number) => {
    if (count >= 20) return '#ef4444';
    if (count >= 5) return '#ff8c42';
    return '#fbbf24';
  };

  const getBubbleFill = (count: number) => {
    if (count >= 20) return '#ef4444';
    if (count >= 5) return '#ff8c42';
    return '#fbbf24';
  };

  const getPulseDuration = (count: number) => {
    if (count >= 20) return '0.6s';
    if (count >= 5) return '1.2s';
    return '2s';
  };

  const fill = getPassengerFill(station.waitPassengers);
  const stroke = getPassengerStroke(station.waitPassengers);
  const bubbleFill = getBubbleFill(station.waitPassengers);
  const pulseDuration = getPulseDuration(station.waitPassengers);
  const isClickable = drawing || onClick;

  return (
    <g
      transform={`translate(${station.x}, ${station.y})`}
      style={{ cursor: isClickable ? 'pointer' : 'default' }}
      onClick={() => onClick && onClick(station)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <circle
        r={14}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        opacity={0.6}
      >
        <animate
          attributeName="r"
          values="14;20;14"
          dur={pulseDuration}
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.6;0;0.6"
          dur={pulseDuration}
          repeatCount="indefinite"
        />
      </circle>

      <circle
        r={10}
        fill={fill}
        stroke={highlight ? '#ff8c42' : drawing ? '#fbbf24' : '#475569'}
        strokeWidth={highlight || drawing ? 3 : 2}
        style={{ transition: 'all 0.2s ease' }}
      />

      <circle r={4} fill="white" opacity={0.9} />

      {station.waitPassengers > 0 && (
        <g transform={`translate(0, -24)`}>
          <rect
            x={-(String(station.waitPassengers).length * 6 + 10) / 2}
            y={-10}
            width={String(station.waitPassengers).length * 6 + 10}
            height={18}
            rx={9}
            fill={bubbleFill}
            opacity={0.95}
          />
          <text
            textAnchor="middle"
            y={3}
            fill="white"
            fontSize={11}
            fontWeight={700}
          >
            {station.waitPassengers}
          </text>
        </g>
      )}

      <g transform={`translate(0, 26)`}>
        <text
          textAnchor="middle"
          fill="white"
          fontSize={12}
          fontWeight={500}
          opacity={hovered ? 1 : 0.85}
        >
          {station.name}
        </text>
      </g>

      {hovered && (
        <g transform={`translate(0, -46)`}>
          <rect
            x={-80}
            y={0}
            width={160}
            height={52}
            rx={6}
            fill="#0f172a"
            stroke="#3a4d6b"
            strokeWidth={1}
            opacity={0.95}
          />
          <text x={-72} y={16} fill="#94a3b8" fontSize={10}>
            海拔: {station.altitude}m
          </text>
          <text x={-72} y={30} fill="#94a3b8" fontSize={10}>
            等待人数: <tspan fill={stroke} fontWeight={600}>{station.waitPassengers}人</tspan>
          </text>
          <text x={-72} y={44} fill="#94a3b8" fontSize={10}>
            类型: {station.curveId === 'business' ? '商业区' : station.curveId === 'residential' ? '住宅区' : '混合区'}
          </text>
        </g>
      )}
    </g>
  );
}
