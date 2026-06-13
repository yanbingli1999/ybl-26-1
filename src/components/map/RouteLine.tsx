import { useState } from 'react';
import type { Route, Station } from '../../types';

interface RouteLineProps {
  route: Route;
  stations: Station[];
  onClick?: (route: Route) => void;
}

export function RouteLine({ route, stations, onClick }: RouteLineProps) {
  const [hovered, setHovered] = useState(false);

  const stationMap = new Map(stations.map((s) => [s.id, s]));
  const coords: string[] = [];

  for (const sid of route.stationIds) {
    const s = stationMap.get(sid);
    if (s) {
      coords.push(`${s.x},${s.y}`);
    }
  }

  const pointsStr = coords.join(' ');
  const lineWidth = hovered ? 6 : 4;

  const filterId = `route-glow-${route.id}`;

  return (
    <g
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      onClick={() => onClick && onClick(route)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <polyline
        points={pointsStr}
        fill="none"
        stroke={route.color}
        strokeWidth={lineWidth + 6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.25}
        filter={`url(#${filterId})`}
      />

      <polyline
        points={pointsStr}
        fill="none"
        stroke={route.color}
        strokeWidth={lineWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={hovered ? 1 : 0.9}
        style={{ transition: 'stroke-width 0.2s ease' }}
      />

      {hovered && coords.length >= 2 && (
        <>
          {route.stationIds.map((sid, idx) => {
            if (idx === 0) return null;
            const prevS = stationMap.get(route.stationIds[idx - 1]);
            const currS = stationMap.get(sid);
            if (!prevS || !currS) return null;
            const mx = (prevS.x + currS.x) / 2;
            const my = (prevS.y + currS.y) / 2;
            const dx = currS.x - prevS.x;
            const dy = currS.y - prevS.y;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            const nx = dx / len;
            const ny = dy / len;
            const arrowSize = 8;
            const p1x = mx - nx * arrowSize - ny * arrowSize * 0.5;
            const p1y = my - ny * arrowSize + nx * arrowSize * 0.5;
            const p2x = mx - nx * arrowSize + ny * arrowSize * 0.5;
            const p2y = my - ny * arrowSize - nx * arrowSize * 0.5;
            return (
              <polygon
                key={`arrow-${idx}`}
                points={`${mx},${my} ${p1x},${p1y} ${p2x},${p2y}`}
                fill={route.color}
                opacity={0.9}
              />
            );
          })}
        </>
      )}
    </g>
  );
}
