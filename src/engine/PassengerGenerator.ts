import type { Station, Route } from '../types';
import { passengerCurves } from '../data/curves';

export class PassengerGenerator {
  private stations: Station[];
  private routes: Route[];
  private lastHour: number;

  constructor(stations: Station[], routes: Route[]) {
    this.stations = stations;
    this.routes = routes;
    this.lastHour = -1;
  }

  updateStations(stations: Station[]): void {
    this.stations = stations;
  }

  updateRoutes(routes: Route[]): void {
    this.routes = routes;
  }

  tick(gameMinute: number, deltaMinutes: number): Station[] {
    const currentHour = Math.floor(gameMinute / 60);

    if (currentHour !== this.lastHour) {
      this.lastHour = currentHour;
      return this.updateByHour(currentHour);
    }

    return this.updateByMinute(deltaMinutes, currentHour);
  }

  private updateByHour(hour: number): Station[] {
    const h = hour % 24;
    return this.stations.map(station => {
      const curve = passengerCurves[station.curveId] || passengerCurves['mix'];
      const targetLevel = curve[h] || 0;
      const current = station.waitPassengers;
      const diff = targetLevel - current;
      const variation = Math.floor(Math.random() * 5) - 2;
      const change = Math.sign(diff) * Math.min(Math.abs(diff), Math.max(1, Math.floor(targetLevel * 0.3)));
      const newCount = Math.max(0, current + change + variation);
      return { ...station, waitPassengers: newCount };
    });
  }

  private updateByMinute(deltaMinutes: number, currentHour: number): Station[] {
    const h = currentHour % 24;
    return this.stations.map(station => {
      const curve = passengerCurves[station.curveId] || passengerCurves['mix'];
      const targetLevel = curve[h] || 0;
      const current = station.waitPassengers;

      if (current < targetLevel && Math.random() < 0.15 * deltaMinutes) {
        const add = Math.random() < 0.7 ? 1 : (Math.random() < 0.5 ? 2 : 0);
        return { ...station, waitPassengers: Math.min(targetLevel + 5, current + add) };
      }

      return station;
    });
  }
}
