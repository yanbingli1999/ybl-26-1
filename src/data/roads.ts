import type { RoadSegment } from '../types';
import { initStations } from './stations';
import { distance, randomRange } from '../utils/math';
import { generateId } from '../utils/id';

export function initRoads(): RoadSegment[] {
  const stations = initStations();
  const stationIds = stations.map(s => s.id);
  const count = stations.length;

  const roads: RoadSegment[] = [];
  const added = new Set<string>();

  for (let i = 0; i < count - 1; i++) {
    const fromId = stationIds[i];
    const toId = stationIds[i + 1];
    const from = stations[i];
    const to = stations[i + 1];
    const key = `${fromId}-${toId}`;
    const key2 = `${toId}-${fromId}`;
    if (added.has(key) || added.has(key2)) continue;
    added.add(key);
    added.add(key2);
    roads.push({
      id: generateId('road'),
      fromStationId: fromId,
      toStationId: toId,
      length: Math.round(distance(from.x, from.y, to.x, to.y)),
      baseSpeed: Math.round(randomRange(40, 60)),
      congestionLevel: Math.round(randomRange(0, 20)),
      elevation: Math.abs(from.altitude - to.altitude)
    });
  }

  const extraPairs = [
    [0, 11],
    [3, 9],
    [3, 12],
    [4, 8],
    [5, 14],
    [6, 8],
    [7, 18],
    [14, 15],
    [15, 16],
    [16, 17],
    [17, 18],
    [18, 19],
    [19, 14],
    [19, 5],
  ];

  for (const [ai, bi] of extraPairs) {
    if (ai >= count || bi >= count) continue;
    const fromId = stationIds[ai];
    const toId = stationIds[bi];
    const key = `${fromId}-${toId}`;
    const key2 = `${toId}-${fromId}`;
    if (added.has(key) || added.has(key2)) continue;
    added.add(key);
    added.add(key2);
    const from = stations[ai];
    const to = stations[bi];
    roads.push({
      id: generateId('road'),
      fromStationId: fromId,
      toStationId: toId,
      length: Math.round(distance(from.x, from.y, to.x, to.y)),
      baseSpeed: Math.round(randomRange(40, 60)),
      congestionLevel: Math.round(randomRange(0, 20)),
      elevation: Math.abs(from.altitude - to.altitude)
    });
  }

  return roads;
}
