import { create } from 'zustand';
import type {
  GameState,
  Station,
  Route,
  RoadSegment,
  Vehicle,
  Driver,
  Incident,
  OperationLog,
  DrawingState,
  LogType,
} from '../types';
import { initStations } from '../data/stations';
import { initRoads } from '../data/roads';
import { initVehicles } from '../data/initialVehicles';
import { initDrivers } from '../data/initialDrivers';
import { generateId } from '../utils/id';

const STORAGE_KEY = 'y26_bus_game_save_v1';

function createInitialGameState(): GameState {
  return {
    day: 1,
    gameMinute: 360,
    speed: 1,
    paused: false,
    money: 50000,
    satisfaction: 70,
    totalPassengersToday: 0,
    totalRevenueToday: 0,
    onTimeTrips: 0,
    totalTrips: 0,
    hourlyPassengers: new Array(24).fill(0),
    dailyReportGenerated: false,
  };
}

export interface GameStore {
  game: GameState;
  stations: Station[];
  routes: Route[];
  roads: RoadSegment[];
  vehicles: Vehicle[];
  drivers: Driver[];
  incidents: Incident[];
  logs: OperationLog[];
  drawing: DrawingState;

  setGameSpeed: (s: 1 | 2 | 4) => void;
  togglePause: () => void;
  addLog: (type: LogType, message: string) => void;

  enableDrawing: () => void;
  disableDrawing: () => void;
  addTempStation: (id: string) => void;
  removeTempStation: () => void;
  resetTempStation: () => void;

  createRoute: (name: string, color: string, fare: number) => void;
  deleteRoute: (id: string) => void;

  assignVehicleToRoute: (vehicleId: string, routeId: string, driverId: string) => void;
  dispatchVehicle: (vehicleId: string) => void;
  recallVehicle: (vehicleId: string) => void;
  forceRestDriver: (driverId: string) => void;

  setGame: (partial: Partial<GameState>) => void;
  setStationPassengers: (id: string, count: number) => void;
  setRoadCongestion: (id: string, level: number) => void;
  setVehicleState: (id: string, partial: Partial<Vehicle>) => void;
  setDriverState: (id: string, partial: Partial<Driver>) => void;

  addIncident: (incident: Omit<Incident, 'id' | 'resolved'>) => void;
  resolveIncident: (id: string) => void;

  resetDailyStats: () => void;
  saveToLocal: () => void;
  loadFromLocal: () => boolean;
  resetAll: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: createInitialGameState(),
  stations: initStations(),
  routes: [],
  roads: initRoads(),
  vehicles: initVehicles(),
  drivers: initDrivers(),
  incidents: [],
  logs: [],
  drawing: { enabled: false, tempStationIds: [] },

  setGameSpeed: (s) => set({ game: { ...get().game, speed: s } }),

  togglePause: () => set({ game: { ...get().game, paused: !get().game.paused } }),

  addLog: (type, message) => {
    const log: OperationLog = {
      id: generateId('log'),
      time: get().game.gameMinute,
      type,
      message,
    };
    const newLogs = [log, ...get().logs].slice(0, 200);
    set({ logs: newLogs });
  },

  enableDrawing: () => set({ drawing: { enabled: true, tempStationIds: [] } }),
  disableDrawing: () => set({ drawing: { enabled: false, tempStationIds: [] } }),
  addTempStation: (id) => {
    const temp = [...get().drawing.tempStationIds];
    if (!temp.includes(id)) {
      temp.push(id);
      set({ drawing: { ...get().drawing, tempStationIds: temp } });
    }
  },
  removeTempStation: () => {
    const temp = [...get().drawing.tempStationIds];
    temp.pop();
    set({ drawing: { ...get().drawing, tempStationIds: temp } });
  },
  resetTempStation: () => set({ drawing: { ...get().drawing, tempStationIds: [] } }),

  createRoute: (name, color, fare) => {
    const tempIds = get().drawing.tempStationIds;
    if (tempIds.length < 2) return;
    const route: Route = {
      id: generateId('rt'),
      name,
      color,
      fare,
      stationIds: [...tempIds],
      active: true,
    };
    set({
      routes: [...get().routes, route],
      drawing: { ...get().drawing, tempStationIds: [] },
    });
    get().addLog('success', `创建线路: ${name} (${tempIds.length}站)`);
  },

  deleteRoute: (id) => {
    const route = get().routes.find(r => r.id === id);
    set({ routes: get().routes.filter(r => r.id !== id) });
    const affectedVehicles = get().vehicles
      .filter(v => v.routeId === id)
      .map(v => v.id);
    if (affectedVehicles.length > 0) {
      set({
        vehicles: get().vehicles.map(v =>
          affectedVehicles.includes(v.id)
            ? { ...v, routeId: null, driverId: null, status: 'idle', currentStationIndex: 0, segmentProgress: 0, passengers: 0, direction: 'forward' }
            : v
        ),
        drivers: get().drivers.map(d =>
          d.currentVehicleId && affectedVehicles.includes(d.currentVehicleId)
            ? { ...d, status: 'resting', currentVehicleId: null }
            : d
        ),
      });
    }
    if (route) {
      get().addLog('warning', `删除线路: ${route.name}`);
    }
  },

  assignVehicleToRoute: (vehicleId, routeId, driverId) => {
    const vehicle = get().vehicles.find(v => v.id === vehicleId);
    const driver = get().drivers.find(d => d.id === driverId);
    const route = get().routes.find(r => r.id === routeId);
    if (!vehicle || !driver || !route) return;
    if (vehicle.status !== 'idle') return;
    if (driver.status !== 'resting') return;
    if (driver.fatigueLevel > 80) {
      get().addLog('danger', `司机${driver.name}疲劳度过高，无法出车`);
      return;
    }
    set({
      vehicles: get().vehicles.map(v =>
        v.id === vehicleId
          ? { ...v, routeId, driverId, status: 'idle', currentStationIndex: 0, segmentProgress: 0, passengers: 0, direction: 'forward' }
          : v
      ),
      drivers: get().drivers.map(d =>
        d.id === driverId
          ? { ...d, status: 'onDuty', currentVehicleId: vehicleId }
          : d
      ),
    });
    get().addLog('info', `${vehicle.plateNumber} 分配到 ${route.name}，司机: ${driver.name}`);
  },

  dispatchVehicle: (vehicleId) => {
    const vehicle = get().vehicles.find(v => v.id === vehicleId);
    if (!vehicle || vehicle.status !== 'idle' || !vehicle.routeId) return;
    set({
      vehicles: get().vehicles.map(v =>
        v.id === vehicleId ? { ...v, status: 'running' } : v
      ),
    });
    get().addLog('success', `${vehicle.plateNumber} 已发车`);
  },

  recallVehicle: (vehicleId) => {
    const vehicle = get().vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return;
    const driverId = vehicle.driverId;
    set({
      vehicles: get().vehicles.map(v =>
        v.id === vehicleId
          ? { ...v, routeId: null, driverId: null, status: 'idle', currentStationIndex: 0, segmentProgress: 0, passengers: 0, direction: 'forward' }
          : v
      ),
      drivers: get().drivers.map(d =>
        d.id === driverId
          ? { ...d, status: 'resting', currentVehicleId: null }
          : d
      ),
    });
    get().addLog('warning', `${vehicle.plateNumber} 已撤回停车场`);
  },

  forceRestDriver: (driverId) => {
    const driver = get().drivers.find(d => d.id === driverId);
    if (!driver) return;
    const vehicleId = driver.currentVehicleId;
    set({
      drivers: get().drivers.map(d =>
        d.id === driverId
          ? { ...d, status: 'resting', currentVehicleId: null }
          : d
      ),
      vehicles: get().vehicles.map(v =>
        v.id === vehicleId
          ? { ...v, driverId: null, status: 'idle' }
          : v
      ),
    });
    get().addLog('warning', `强制司机${driver.name}休息`);
  },

  setGame: (partial) => set({ game: { ...get().game, ...partial } }),
  setStationPassengers: (id, count) => set({
    stations: get().stations.map(s =>
      s.id === id ? { ...s, waitPassengers: Math.max(0, count) } : s
    ),
  }),
  setRoadCongestion: (id, level) => set({
    roads: get().roads.map(r =>
      r.id === id ? { ...r, congestionLevel: Math.max(0, Math.min(100, level)) } : r
    ),
  }),
  setVehicleState: (id, partial) => set({
    vehicles: get().vehicles.map(v =>
      v.id === id ? { ...v, ...partial } : v
    ),
  }),
  setDriverState: (id, partial) => set({
    drivers: get().drivers.map(d =>
      d.id === id ? { ...d, ...partial } : d
    ),
  }),

  addIncident: (incident) => {
    const newIncident: Incident = {
      ...incident,
      id: generateId('inc'),
      resolved: false,
    };
    set({ incidents: [...get().incidents, newIncident] });
    get().addLog('danger', `事故: ${newIncident.description}`);
  },

  resolveIncident: (id) => {
    const inc = get().incidents.find(i => i.id === id);
    set({
      incidents: get().incidents.map(i =>
        i.id === id ? { ...i, resolved: true } : i
      ),
    });
    if (inc) {
      get().addLog('success', `事故已处理: ${inc.description}`);
    }
  },

  resetDailyStats: () => {
    const { game } = get();
    set({
      game: {
        ...game,
        day: game.day + 1,
        gameMinute: 360,
        totalPassengersToday: 0,
        totalRevenueToday: 0,
        onTimeTrips: 0,
        totalTrips: 0,
        hourlyPassengers: new Array(24).fill(0),
        dailyReportGenerated: false,
      },
      stations: get().stations.map(s => ({ ...s, waitPassengers: 0 })),
      drivers: get().drivers.map(d => ({
        ...d,
        fatigueLevel: Math.max(0, d.fatigueLevel - 50),
        todayWorkMinutes: 0,
        status: d.currentVehicleId ? 'onDuty' : 'resting',
      })),
      incidents: get().incidents.filter(i => !i.resolved),
    });
    get().addLog('info', `========== 第 ${game.day + 1} 天开始 ==========`);
  },

  saveToLocal: () => {
    const state = get();
    const data = {
      game: state.game,
      stations: state.stations,
      routes: state.routes,
      roads: state.roads,
      vehicles: state.vehicles,
      drivers: state.drivers,
      incidents: state.incidents,
      savedAt: Date.now(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      get().addLog('success', '游戏已保存');
    } catch (e) {
      get().addLog('danger', '保存失败');
    }
  },

  loadFromLocal: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data && data.game) {
        set({
          game: data.game,
          stations: data.stations || initStations(),
          routes: data.routes || [],
          roads: data.roads || initRoads(),
          vehicles: data.vehicles || initVehicles(),
          drivers: data.drivers || initDrivers(),
          incidents: data.incidents || [],
          logs: [],
          drawing: { enabled: false, tempStationIds: [] },
        });
        get().addLog('info', `存档加载成功 (第${data.game.day}天)`);
        return true;
      }
    } catch (e) {
      // ignore
    }
    return false;
  },

  resetAll: () => {
    set({
      game: createInitialGameState(),
      stations: initStations(),
      routes: [],
      roads: initRoads(),
      vehicles: initVehicles(),
      drivers: initDrivers(),
      incidents: [],
      logs: [],
      drawing: { enabled: false, tempStationIds: [] },
    });
  },
}));
