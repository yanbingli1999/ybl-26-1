import { useState, useRef, useCallback, useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import type { Station } from '../../types';
import { StationMarker } from './StationMarker';
import { RouteLine } from './RouteLine';
import { VehicleIcon } from './VehicleIcon';

const VIEWBOX_W = 1000;
const VIEWBOX_H = 700;
const MIN_SCALE = 0.5;
const MAX_SCALE = 3;

export function CityMap() {
  const {
    stations,
    routes,
    roads,
    vehicles,
    drawing,
    addTempStation,
  } = useGameStore();

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, ox: 0, oy: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const getCongestionColor = (level: number) => {
    if (level >= 60) return '#ef4444';
    if (level >= 30) return '#fbbf24';
    return '#10b981';
  };

  const getCongestionWidth = (level: number) => {
    return 2 + level / 25;
  };

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale((s) => Math.max(MIN_SCALE, Math.min(MAX_SCALE, s * delta)));
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0 || drawing.enabled) return;
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y });
    },
    [drawing.enabled, offset]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setOffset({
        x: dragStart.ox + dx,
        y: dragStart.oy + dy,
      });
    },
    [isDragging, dragStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const handleStationClick = useCallback(
    (station: Station) => {
      if (drawing.enabled) {
        addTempStation(station.id);
      }
    },
    [drawing.enabled, addTempStation]
  );

  const stationMap = new Map(stations.map((s) => [s.id, s]));

  const tempCoords: string[] = [];
  for (const sid of drawing.tempStationIds) {
    const s = stationMap.get(sid);
    if (s) tempCoords.push(`${s.x},${s.y}`);
  }
  const tempPointsStr = tempCoords.join(' ');

  const contourLines = [
    { cx: 500, cy: 350, rx: 420, ry: 300, opacity: 0.03 },
    { cx: 500, cy: 350, rx: 340, ry: 240, opacity: 0.04 },
    { cx: 500, cy: 350, rx: 260, ry: 180, opacity: 0.05 },
    { cx: 500, cy: 350, rx: 180, ry: 120, opacity: 0.06 },
    { cx: 500, cy: 350, rx: 100, ry: 70, opacity: 0.07 },
    { cx: 250, cy: 200, rx: 120, ry: 80, opacity: 0.04 },
    { cx: 750, cy: 180, rx: 100, ry: 60, opacity: 0.04 },
    { cx: 200, cy: 520, rx: 140, ry: 90, opacity: 0.04 },
    { cx: 800, cy: 500, rx: 110, ry: 70, opacity: 0.04 },
  ];

  return (
    <div
      className="absolute inset-0 bg-bg-primary overflow-hidden"
      onWheel={handleWheel}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        preserveAspectRatio="xMidYMid meet"
        width="100%"
        height="100%"
        style={{ cursor: isDragging ? 'grabbing' : drawing.enabled ? 'crosshair' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <defs>
          <linearGradient id="mountainFog" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a2332" />
            <stop offset="40%" stopColor="#243447" />
            <stop offset="70%" stopColor="#1c2a3e" />
            <stop offset="100%" stopColor="#141c2a" />
          </linearGradient>

          <radialGradient id="fogGradient1" cx="30%" cy="30%" r="50%">
            <stop offset="0%" stopColor="#2ec4b6" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#2ec4b6" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="fogGradient2" cx="70%" cy="60%" r="45%">
            <stop offset="0%" stopColor="#ff8c42" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#ff8c42" stopOpacity="0" />
          </radialGradient>

          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g
          transform={`translate(${offset.x}, ${offset.y}) scale(${scale})`}
          style={{ transformOrigin: 'center center' }}
        >
          <rect x={0} y={0} width={VIEWBOX_W} height={VIEWBOX_H} fill="url(#mountainFog)" />
          <rect x={0} y={0} width={VIEWBOX_W} height={VIEWBOX_H} fill="url(#fogGradient1)" />
          <rect x={0} y={0} width={VIEWBOX_W} height={VIEWBOX_H} fill="url(#fogGradient2)" />

          <g opacity={0.5}>
            {contourLines.map((c, i) => (
              <ellipse
                key={`contour-${i}`}
                cx={c.cx}
                cy={c.cy}
                rx={c.rx}
                ry={c.ry}
                fill="none"
                stroke="#64748b"
                strokeWidth={1}
                strokeDasharray="2,6"
                opacity={c.opacity * 15}
              />
            ))}
          </g>

          <g>
            {roads.map((road) => {
              const from = stationMap.get(road.fromStationId);
              const to = stationMap.get(road.toStationId);
              if (!from || !to) return null;
              return (
                <line
                  key={road.id}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={getCongestionColor(road.congestionLevel)}
                  strokeWidth={getCongestionWidth(road.congestionLevel)}
                  strokeLinecap="round"
                  opacity={0.55}
                  filter="url(#glow)"
                />
              );
            })}
          </g>

          <g>
            {routes.map((route) => (
              <RouteLine key={route.id} route={route} stations={stations} />
            ))}
          </g>

          {drawing.enabled && tempPointsStr && (
            <g>
              <polyline
                points={tempPointsStr}
                fill="none"
                stroke="#ff8c42"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="8,6"
                opacity={0.85}
              />
              <polyline
                points={tempPointsStr}
                fill="none"
                stroke="#fbbf24"
                strokeWidth={1}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="8,6"
                opacity={0.7}
              >
                <animate
                  attributeName="stroke-dashoffset"
                  values="0;-28"
                  dur="1s"
                  repeatCount="indefinite"
                />
              </polyline>
            </g>
          )}

          <g>
            {stations.map((station) => {
              const isInTemp = drawing.tempStationIds.includes(station.id);
              return (
                <StationMarker
                  key={station.id}
                  station={station}
                  onClick={handleStationClick}
                  highlight={isInTemp}
                  drawing={drawing.enabled}
                />
              );
            })}
          </g>

          <g>
            {vehicles.map((vehicle) => {
              const route = routes.find((r) => r.id === vehicle.routeId) || null;
              return (
                <VehicleIcon
                  key={vehicle.id}
                  vehicle={vehicle}
                  route={route}
                  stations={stations}
                  roads={roads}
                />
              );
            })}
          </g>
        </g>
      </svg>

      <div className="absolute bottom-4 left-4 flex flex-col gap-2">
        <div className="metal-card text-xs text-text-secondary font-mono py-1.5">
          缩放: {Math.round(scale * 100)}%
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setScale((s) => Math.min(MAX_SCALE, s * 1.2))}
            className="btn-metal w-8 h-8 flex items-center justify-center"
          >
            +
          </button>
          <button
            onClick={() => setScale((s) => Math.max(MIN_SCALE, s / 1.2))}
            className="btn-metal w-8 h-8 flex items-center justify-center"
          >
            −
          </button>
          <button
            onClick={() => {
              setScale(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="btn-metal w-8 h-8 flex items-center justify-center text-xs"
          >
            ⤢
          </button>
        </div>
      </div>

      <div className="absolute top-4 right-4 metal-card space-y-1.5">
        <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">拥堵图例</div>
        {[
          { color: '#10b981', label: '畅通 (0-30%)' },
          { color: '#fbbf24', label: '缓行 (30-60%)' },
          { color: '#ef4444', label: '拥堵 (60-100%)' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div
              className="w-4 h-1 rounded"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-[10px] text-text-secondary">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
