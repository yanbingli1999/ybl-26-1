import type { Driver, Vehicle, Route, RoadSegment } from '../types';

export interface FatigueResult {
  drivers: Driver[];
  warnings: { driverId: string; message: string }[];
}

export class FatigueManager {
  private lastLoggedFatigue: Set<string>;

  constructor() {
    this.lastLoggedFatigue = new Set();
  }

  tick(
    drivers: Driver[],
    vehicles: Vehicle[],
    routes: Route[],
    roads: RoadSegment[],
    deltaMinutes: number
  ): FatigueResult {
    const warnings: { driverId: string; message: string }[] = [];
    const routeMap = new Map(routes.map(r => [r.id, r]));
    const roadKeyMap = new Map<string, number>();
    roads.forEach(r => {
      const key1 = `${r.fromStationId}-${r.toStationId}`;
      const key2 = `${r.toStationId}-${r.fromStationId}`;
      roadKeyMap.set(key1, r.elevation);
      roadKeyMap.set(key2, r.elevation);
    });

    const updatedDrivers = drivers.map(driver => {
      let { fatigueLevel, todayWorkMinutes, status } = driver;

      if (status === 'onDuty') {
        todayWorkMinutes += deltaMinutes;
        const vehicle = vehicles.find(v => v.id === driver.currentVehicleId);
        let altitudePenalty = 0;

        if (vehicle && vehicle.routeId && vehicle.status === 'running') {
          const route = routeMap.get(vehicle.routeId);
          if (route && route.stationIds.length >= 2) {
            const idx = vehicle.currentStationIndex;
            const ids = route.stationIds;
            if (idx < ids.length - 1) {
              const fromId = ids[idx];
              const toId = ids[idx + 1];
              const elev = roadKeyMap.get(`${fromId}-${toId}`) || 0;
              altitudePenalty = elev / 50;
            }
          }
        }

        const expFactor = Math.max(0.6, 1 - driver.experienceYears * 0.02);
        fatigueLevel += deltaMinutes * (0.05 + altitudePenalty * 0.02) * expFactor;

        if (fatigueLevel > 80 && !this.lastLoggedFatigue.has(driver.id)) {
          warnings.push({
            driverId: driver.id,
            message: `司机${driver.name}疲劳度过高(${Math.round(fatigueLevel)}%)，请注意安排休息！`,
          });
          this.lastLoggedFatigue.add(driver.id);
        }
        if (fatigueLevel <= 80 && this.lastLoggedFatigue.has(driver.id)) {
          this.lastLoggedFatigue.delete(driver.id);
        }
      } else if (status === 'resting') {
        fatigueLevel -= deltaMinutes * 0.2;
      }

      fatigueLevel = Math.max(0, Math.min(100, fatigueLevel));

      return {
        ...driver,
        fatigueLevel,
        todayWorkMinutes,
        status,
      };
    });

    return { drivers: updatedDrivers, warnings };
  }

  resetDaily(): void {
    this.lastLoggedFatigue.clear();
  }
}
