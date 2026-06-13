import type { RoadSegment, Vehicle } from '../types';

export class CongestionCalculator {
  private roads: RoadSegment[];
  private vehicleSegmentMap: Map<string, string>;

  constructor(roads: RoadSegment[]) {
    this.roads = roads;
    this.vehicleSegmentMap = new Map();
  }

  updateRoads(roads: RoadSegment[]): void {
    this.roads = roads;
  }

  tick(gameMinute: number, vehicles: Vehicle[], deltaMinutes: number = 1): RoadSegment[] {
    const hour = Math.floor(gameMinute / 60);
    const isMorningRush = hour >= 7 && hour < 9;
    const isEveningRush = hour >= 17 && hour < 19;
    const isPeak = isMorningRush || isEveningRush;

    const segmentVehicleCount = this.countVehiclesOnSegments(vehicles);

    return this.roads.map(road => {
      const vCount = segmentVehicleCount.get(road.id) || 0;
      let newLevel = road.congestionLevel;

      if (isPeak) {
        const rushFactor = isMorningRush ? 1.2 : 1.0;
        const vehicleInfluence = vCount * 2.5;
        const baseRise = 3 * rushFactor * deltaMinutes;
        newLevel += baseRise + vehicleInfluence * 0.3 * deltaMinutes;
        if (hour === 8 || hour === 18) {
          newLevel += 2 * deltaMinutes;
        }
      } else {
        const decayRate = 1.5 * deltaMinutes;
        newLevel -= decayRate;
        if (vCount > 0) {
          newLevel += vCount * 0.8 * deltaMinutes;
        }
      }

      newLevel = Math.max(0, Math.min(100, newLevel));
      return { ...road, congestionLevel: newLevel };
    });
  }

  private countVehiclesOnSegments(vehicles: Vehicle[]): Map<string, number> {
    const count = new Map<string, number>();
    for (const v of vehicles) {
      if (v.status !== 'running') continue;
      const segId = this.vehicleSegmentMap.get(v.id);
      if (segId) {
        count.set(segId, (count.get(segId) || 0) + 1);
      }
    }
    return count;
  }

  setVehicleSegment(vehicleId: string, segmentId: string | null): void {
    if (segmentId) {
      this.vehicleSegmentMap.set(vehicleId, segmentId);
    } else {
      this.vehicleSegmentMap.delete(vehicleId);
    }
  }
}
