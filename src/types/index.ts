export interface Station {
  id: string;
  name: string;
  x: number;
  y: number;
  altitude: number;
  waitPassengers: number;
  curveId: string;
}

export interface Route {
  id: string;
  name: string;
  color: string;
  fare: number;
  stationIds: string[];
  active: boolean;
}

export interface RoadSegment {
  id: string;
  fromStationId: string;
  toStationId: string;
  length: number;
  baseSpeed: number;
  congestionLevel: number;
  elevation: number;
}

export type VehicleModel = 'small' | 'medium' | 'large';
export type VehicleStatus = 'idle' | 'running' | 'boarding' | 'broken';
export type Direction = 'forward' | 'backward';

export interface Vehicle {
  id: string;
  plateNumber: string;
  model: VehicleModel;
  capacity: number;
  routeId: string | null;
  driverId: string | null;
  status: VehicleStatus;
  currentStationIndex: number;
  segmentProgress: number;
  passengers: number;
  direction: Direction;
}

export type DriverStatus = 'resting' | 'onDuty' | 'offDuty';

export interface Driver {
  id: string;
  name: string;
  experienceYears: number;
  fatigueLevel: number;
  todayWorkMinutes: number;
  status: DriverStatus;
  currentVehicleId: string | null;
}

export type IncidentType = 'congestion' | 'accident' | 'breakdown' | 'weather';
export type ImpactLevel = 1 | 2 | 3;

export interface Incident {
  id: string;
  type: IncidentType;
  segmentId: string;
  routeId: string | null;
  gameTime: number;
  durationMinutes: number;
  impactLevel: ImpactLevel;
  resolved: boolean;
  description: string;
}

export interface GameState {
  day: number;
  gameMinute: number;
  speed: 1 | 2 | 4;
  paused: boolean;
  money: number;
  satisfaction: number;
  totalPassengersToday: number;
  totalRevenueToday: number;
  onTimeTrips: number;
  totalTrips: number;
  hourlyPassengers: number[];
  dailyReportGenerated: boolean;
}

export type LogType = 'info' | 'warning' | 'danger' | 'success';

export interface OperationLog {
  id: string;
  time: number;
  type: LogType;
  message: string;
}

export interface DrawingState {
  enabled: boolean;
  tempStationIds: string[];
}
