import type { Vehicle, Route, Station, Direction } from '../../types';

interface VehicleIconProps {
  vehicle: Vehicle;
  route: Route | null;
  stations: Station[];
  roads: { id: string; fromStationId: string; toStationId: string }[];
}

export function VehicleIcon({ vehicle, route, stations, roads }: VehicleIconProps) {
  const stationMap = new Map(stations.map((s) => [s.id, s]));

  let x = 0;
  let y = 0;
  let angle = 0;
  let fromStation: Station | null = null;
  let toStation: Station | null = null;

  if (route && route.stationIds.length >= 2) {
    const n = route.stationIds.length;
    let currentIdx = vehicle.currentStationIndex;
    let nextIdx: number;
    const dir: Direction = vehicle.direction;

    if (dir === 'forward') {
      nextIdx = Math.min(currentIdx + 1, n - 1);
    } else {
      nextIdx = Math.max(currentIdx - 1, 0);
    }

    const fromId = route.stationIds[currentIdx] || route.stationIds[0];
    const toId = route.stationIds[nextIdx] || route.stationIds[n - 1];
    fromStation = stationMap.get(fromId) || null;
    toStation = stationMap.get(toId) || null;

    if (fromStation && toStation) {
      const progress = Math.max(0, Math.min(1, vehicle.segmentProgress));
      x = fromStation.x + (toStation.x - fromStation.x) * progress;
      y = fromStation.y + (toStation.y - fromStation.y) * progress;

      const dx = toStation.x - fromStation.x;
      const dy = toStation.y - fromStation.y;
      angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    } else if (fromStation) {
      x = fromStation.x;
      y = fromStation.y;
    }
  } else {
    const fallbackStation = stations[0];
    if (fallbackStation) {
      x = fallbackStation.x;
      y = fallbackStation.y;
    }
  }

  const routeColor = route?.color || '#64748b';
  const capacityRatio = vehicle.capacity > 0 ? vehicle.passengers / vehicle.capacity : 0;

  const getLoadColor = () => {
    if (capacityRatio >= 0.9) return '#ef4444';
    if (capacityRatio >= 0.6) return '#f59e0b';
    return '#22c55e';
  };

  const statusColor =
    vehicle.status === 'running'
      ? '#22c55e'
      : vehicle.status === 'boarding'
      ? '#f59e0b'
      : vehicle.status === 'broken'
      ? '#ef4444'
      : '#64748b';

  return (
    <g transform={`translate(${x}, ${y})`}>
      <g transform={`rotate(${angle})`}>
        <defs>
          <filter id={`v-shadow-${vehicle.id}`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse
          cx={0}
          cy={2}
          rx={18}
          ry={4}
          fill="black"
          opacity={0.2}
        />

        <rect
          x={-18}
          y={-10}
          width={36}
          height={18}
          rx={5}
          fill="#1e293b"
          stroke={routeColor}
          strokeWidth={2}
          filter={`url(#v-shadow-${vehicle.id})`}
        />

        <rect
          x={-18}
          y={-10}
          width={36}
          height={18}
          rx={5}
          fill="none"
          stroke={statusColor}
          strokeWidth={1}
          strokeDasharray={vehicle.status === 'boarding' ? '3,2' : 'none'}
          opacity={0.8}
        />

        <rect
          x={-14}
          y={-7}
          width={8}
          height={6}
          rx={1}
          fill="#38bdf8"
          opacity={0.6}
        />
        <rect
          x={-4}
          y={-7}
          width={8}
          height={6}
          rx={1}
          fill="#38bdf8"
          opacity={0.6}
        />
        <rect
          x={6}
          y={-7}
          width={8}
          height={6}
          rx={1}
          fill="#38bdf8"
          opacity={0.6}
        />

        <circle cx={-12} cy={9} r={3} fill="#0f172a" stroke="#475569" strokeWidth={1} />
        <circle cx={12} cy={9} r={3} fill="#0f172a" stroke="#475569" strokeWidth={1} />
        <circle cx={-12} cy={9} r={1.5} fill="#64748b" />
        <circle cx={12} cy={9} r={1.5} fill="#64748b" />

        <rect x={15} y={-6} width={4} height={3} rx={1} fill="#fbbf24" opacity={0.9} />
        <rect x={15} y={3} width={4} height={3} rx={1} fill="#ef4444" opacity={0.9} />

        <polygon
          points={`22,0 16,-5 16,5`}
          fill={statusColor}
          opacity={vehicle.status === 'running' ? 0.9 : 0.4}
        />
      </g>

      <g transform={`translate(0, -24)`}>
        <rect
          x={-vehicle.plateNumber.length * 3 - 4}
          y={-6}
          width={vehicle.plateNumber.length * 6 + 8}
          height={12}
          rx={3}
          fill="#0f172a"
          stroke={routeColor}
          strokeWidth={1}
          opacity={0.9}
        />
        <text
          textAnchor="middle"
          y={3}
          fill="#e2e8f0"
          fontSize={9}
          fontWeight={600}
          fontFamily="monospace"
        >
          {vehicle.plateNumber}
        </text>
      </g>

      <g transform={`translate(20, -8)`}>
        <rect
          x={0}
          y={-6}
          width={24}
          height={12}
          rx={4}
          fill={getLoadColor()}
          opacity={0.95}
        />
        <text
          x={12}
          y={3}
          textAnchor="middle"
          fill="white"
          fontSize={9}
          fontWeight={700}
        >
          {vehicle.passengers}/{vehicle.capacity}
        </text>
      </g>
    </g>
  );
}
