import type { GameStore } from '../store/useGameStore';
import type {
  GameState,
  Station,
  RoadSegment,
  Vehicle,
  Driver,
  Route,
} from '../types';
import { PassengerGenerator } from './PassengerGenerator';
import { CongestionCalculator } from './CongestionCalculator';
import { FatigueManager } from './FatigueManager';
import { IncidentGenerator } from './IncidentGenerator';

export class SimulationEngine {
  private store: GameStore;
  private passengerGen: PassengerGenerator;
  private congestionCalc: CongestionCalculator;
  private fatigueMgr: FatigueManager;
  private incidentGen: IncidentGenerator;
  private pendingMinutes: number;

  constructor(store: GameStore) {
    this.store = store;
    this.passengerGen = new PassengerGenerator(store.stations, store.routes);
    this.congestionCalc = new CongestionCalculator(store.roads);
    this.fatigueMgr = new FatigueManager();
    this.incidentGen = new IncidentGenerator();
    this.pendingMinutes = 0;
  }

  step(deltaMs: number, realSpeed: number): boolean {
    const { game } = this.store;
    if (game.paused) return false;

    const speedMultiplier = realSpeed || game.speed;
    const gameMinutesPerRealSecond = 0.5 * speedMultiplier;
    const deltaGameMinutes = (deltaMs / 1000) * gameMinutesPerRealSecond;
    this.pendingMinutes += deltaGameMinutes;

    const fullMinutes = Math.floor(this.pendingMinutes);
    if (fullMinutes <= 0) return false;
    this.pendingMinutes -= fullMinutes;

    let totalDelta = fullMinutes;
    let dailyReportTriggered = false;

    while (totalDelta > 0) {
      const stepMinutes = Math.min(totalDelta, 5);
      const result = this.stepMinutes(stepMinutes);
      if (result) dailyReportTriggered = true;
      totalDelta -= stepMinutes;
    }

    this.recalculateSatisfaction();

    return dailyReportTriggered;
  }

  private stepMinutes(deltaMinutes: number): boolean {
    const state = this.store;
    const { game } = state;

    let newGameMinute = game.gameMinute + deltaMinutes;
    let dayAdvanced = false;
    const dailyReportTriggered = newGameMinute >= 1440 && !game.dailyReportGenerated;

    while (newGameMinute >= 1440) {
      newGameMinute -= 1440;
      dayAdvanced = true;
    }

    this.updateGameTime(newGameMinute);
    this.passengerGen.updateStations(state.stations);
    this.passengerGen.updateRoutes(state.routes);
    const newStations = this.passengerGen.tick(newGameMinute, deltaMinutes);
    this.applyStations(newStations);

    this.congestionCalc.updateRoads(state.roads);
    const newRoads = this.congestionCalc.tick(newGameMinute, state.vehicles, deltaMinutes);
    this.applyRoads(newRoads);

    this.processVehicles(deltaMinutes, newGameMinute);

    const fatigueResult = this.fatigueMgr.tick(
      state.drivers,
      state.vehicles,
      state.routes,
      state.roads,
      deltaMinutes
    );
    this.applyDrivers(fatigueResult.drivers);
    for (const w of fatigueResult.warnings) {
      state.addLog('warning', w.message);
    }

    const incident = this.incidentGen.maybeGenerate(
      newGameMinute,
      state.roads,
      state.vehicles,
      state.drivers
    );
    if (incident) {
      state.addIncident(incident);
    }

    if (dayAdvanced) {
      state.setGame({ day: game.day + 1, dailyReportGenerated: false });
    }

    if (dailyReportTriggered) {
      state.setGame({ dailyReportGenerated: true });
      return true;
    }

    return false;
  }

  private updateGameTime(newGameMinute: number): void {
    const state = this.store;
    const prevHour = Math.floor(state.game.gameMinute / 60);
    const newHour = Math.floor(newGameMinute / 60);
    const hourly = [...state.game.hourlyPassengers];

    if (newHour !== prevHour && newHour >= 0 && newHour < 24) {
      const prev = Math.max(0, Math.min(23, prevHour));
      hourly[prev] = state.game.totalPassengersToday;
    }

    state.setGame({ gameMinute: newGameMinute, hourlyPassengers: hourly });
  }

  private processVehicles(deltaMinutes: number, currentMinute: number): void {
    const state = this.store;
    const routeMap = new Map(state.routes.map(r => [r.id, r]));
    const stationMap = new Map(state.stations.map(s => [s.id, s]));
    const roadMap = new Map<string, RoadSegment>();
    state.roads.forEach(r => {
      roadMap.set(`${r.fromStationId}-${r.toStationId}`, r);
      roadMap.set(`${r.toStationId}-${r.fromStationId}`, r);
    });

    const updatedStations = new Map(state.stations.map(s => [s.id, { ...s }]));
    let totalPassengersAdd = 0;
    let totalRevenueAdd = 0;
    let onTimeAdd = 0;
    let totalTripsAdd = 0;

    const updatedVehicles = state.vehicles.map(vehicle => {
      if (vehicle.status !== 'running' || !vehicle.routeId) return vehicle;

      const route = routeMap.get(vehicle.routeId);
      if (!route || route.stationIds.length < 2) return vehicle;

      const fare = route.fare;
      let v = { ...vehicle };
      let remainingDelta = deltaMinutes;

      while (remainingDelta > 0) {
        const stationIds = this.getEffectiveStationIds(route.stationIds, v.direction);
        if (stationIds.length < 2) break;

        let stationIdx = v.currentStationIndex;
        if (stationIdx >= stationIds.length - 1) {
          if (v.direction === 'forward') {
            v.direction = 'backward';
            v.currentStationIndex = route.stationIds.length - 1;
          } else {
            v.direction = 'forward';
            v.currentStationIndex = 0;
          }
          stationIdx = v.currentStationIndex;
          totalTripsAdd++;
          const onTime = Math.random() > 0.2;
          if (onTime) onTimeAdd++;
          state.addLog('info', `${v.plateNumber} 到达终点站，${onTime ? '准点' : '晚点'}到达`);
        }

        const fromId = stationIds[stationIdx];
        const toId = stationIds[stationIdx + 1];
        if (!fromId || !toId) break;

        const road = roadMap.get(`${fromId}-${toId}`);
        if (!road) {
          v.currentStationIndex = stationIdx + 1;
          continue;
        }

        const altitudeFactor = Math.max(0.85, 1 - (road.elevation / 300) * 0.15);
        const congestionFactor = 1 - road.congestionLevel * 0.007;
        const effectiveSpeed = Math.max(5, road.baseSpeed * altitudeFactor * congestionFactor);

        const distanceRemaining = (1 - v.segmentProgress) * road.length;
        const timeToComplete = distanceRemaining / effectiveSpeed;

        if (remainingDelta >= timeToComplete) {
          remainingDelta -= timeToComplete;
          v.segmentProgress = 0;
          v.currentStationIndex = stationIdx + 1;
          const nextStationIdx = v.currentStationIndex;
          const nextStationId = stationIds[nextStationIdx];
          if (nextStationId) {
            const station = updatedStations.get(nextStationId);
            if (station) {
              const alightCount = Math.floor(v.passengers * (0.2 + Math.random() * 0.4));
              v.passengers = Math.max(0, v.passengers - alightCount);
              const seatsLeft = v.capacity - v.passengers;
              const boardCount = Math.min(seatsLeft, station.waitPassengers);
              if (boardCount > 0) {
                station.waitPassengers -= boardCount;
                v.passengers += boardCount;
                totalPassengersAdd += boardCount;
                totalRevenueAdd += boardCount * fare;
              }
            }
          }
        } else {
          const distanceTravelled = effectiveSpeed * remainingDelta;
          const progressDelta = distanceTravelled / road.length;
          v.segmentProgress = Math.min(1, v.segmentProgress + progressDelta);
          remainingDelta = 0;
        }
      }

      return v;
    });

    this.applyVehicles(updatedVehicles);
    this.applyStations(Array.from(updatedStations.values()));

    if (totalPassengersAdd > 0 || totalRevenueAdd > 0 || onTimeAdd > 0 || totalTripsAdd > 0) {
      state.setGame({
        totalPassengersToday: state.game.totalPassengersToday + totalPassengersAdd,
        totalRevenueToday: state.game.totalRevenueToday + totalRevenueAdd,
        money: state.game.money + totalRevenueAdd,
        onTimeTrips: state.game.onTimeTrips + onTimeAdd,
        totalTrips: state.game.totalTrips + totalTripsAdd,
      });
    }
  }

  private getEffectiveStationIds(stationIds: string[], direction: 'forward' | 'backward'): string[] {
    if (direction === 'forward') return stationIds;
    return [...stationIds].reverse();
  }

  private applyStations(stations: Station[]): void {
    const state = this.store as GameStore & { stations: Station[] };
    state.stations = stations;
  }

  private applyRoads(roads: RoadSegment[]): void {
    const state = this.store as GameStore & { roads: RoadSegment[] };
    state.roads = roads;
  }

  private applyVehicles(vehicles: Vehicle[]): void {
    const state = this.store as GameStore & { vehicles: Vehicle[] };
    state.vehicles = vehicles;
  }

  private applyDrivers(drivers: Driver[]): void {
    const state = this.store as GameStore & { drivers: Driver[] };
    state.drivers = drivers;
  }

  private recalculateSatisfaction(): void {
    const state = this.store;
    const { game, stations, vehicles } = state;

    let onTimeBonus = 0;
    if (game.totalTrips > 0) {
      onTimeBonus = (game.onTimeTrips / game.totalTrips) * 20;
    }

    let waitPenalty = 0;
    for (const s of stations) {
      if (s.waitPassengers > 3) {
        waitPenalty += (s.waitPassengers - 3) * 0.1;
      }
    }
    waitPenalty = Math.min(waitPenalty, 25);

    let crowdPenalty = 0;
    let comfortBonus = 0;
    const runningVehicles = vehicles.filter(v => v.status === 'running');
    for (const v of runningVehicles) {
      const load = v.capacity > 0 ? v.passengers / v.capacity : 0;
      if (load > 1.0) crowdPenalty += 2;
      if (load >= 0.3 && load <= 0.6) comfortBonus += 0.5;
    }
    comfortBonus = Math.min(comfortBonus, 5);

    let revenueFactor = 0;
    if (game.totalRevenueToday > 0) {
      revenueFactor = Math.min(5, Math.log10(game.totalRevenueToday + 1) * 0.8);
    }

    const base = 70;
    const newSat = base + onTimeBonus - waitPenalty - crowdPenalty + comfortBonus + revenueFactor;
    const smoothed = game.satisfaction * 0.9 + Math.max(0, Math.min(100, newSat)) * 0.1;

    if (Math.abs(smoothed - game.satisfaction) > 0.1) {
      state.setGame({ satisfaction: Math.round(smoothed * 10) / 10 });
    }
  }
}
