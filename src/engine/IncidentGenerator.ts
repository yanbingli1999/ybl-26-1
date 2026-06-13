import type { Incident, RoadSegment, Vehicle, Driver } from '../types';
import { generateId } from '../utils/id';

type IncidentTemplate = {
  type: Incident['type'];
  descriptions: string[];
  baseProbability: number;
  minDuration: number;
  maxDuration: number;
  minImpact: 1 | 2 | 3;
  maxImpact: 1 | 2 | 3;
};

const INCIDENT_TEMPLATES: IncidentTemplate[] = [
  {
    type: 'congestion',
    descriptions: [
      '{road}路段突发交通拥堵',
      '{road}车流量过大导致通行缓慢',
      '{road}前方红灯排队较长',
    ],
    baseProbability: 0.004,
    minDuration: 10,
    maxDuration: 30,
    minImpact: 1,
    maxImpact: 2,
  },
  {
    type: 'accident',
    descriptions: [
      '{road}发生轻微刮擦事故',
      '{road}两车追尾，正在处理',
      '{road}交通事故，临时占用车道',
    ],
    baseProbability: 0.001,
    minDuration: 20,
    maxDuration: 60,
    minImpact: 2,
    maxImpact: 3,
  },
  {
    type: 'breakdown',
    descriptions: [
      '{vehicle}车辆故障，临时停驶',
      '{vehicle}发动机异常，需要检修',
      '{vehicle}轮胎故障，正在更换',
    ],
    baseProbability: 0.0008,
    minDuration: 15,
    maxDuration: 45,
    minImpact: 2,
    maxImpact: 3,
  },
  {
    type: 'weather',
    descriptions: [
      '山城雾气加重，{road}能见度降低',
      '突降阵雨，{road}路面湿滑',
      '高温天气，{road}车辆行驶缓慢',
    ],
    baseProbability: 0.0015,
    minDuration: 30,
    maxDuration: 90,
    minImpact: 1,
    maxImpact: 2,
  },
];

export class IncidentGenerator {
  private lastCheckMinute: number;

  constructor() {
    this.lastCheckMinute = -1;
  }

  maybeGenerate(
    gameMinute: number,
    roads: RoadSegment[],
    vehicles: Vehicle[],
    drivers: Driver[]
  ): (Omit<Incident, 'id' | 'resolved'> | null) {
    if (gameMinute === this.lastCheckMinute) return null;
    this.lastCheckMinute = gameMinute;

    const hour = Math.floor(gameMinute / 60);
    const isPeak = (hour >= 7 && hour < 9) || (hour >= 17 && hour < 19);

    const activeVehicles = vehicles.filter(v => v.status === 'running');
    const avgCongestion = roads.length > 0
      ? roads.reduce((s, r) => s + r.congestionLevel, 0) / roads.length
      : 0;
    const avgFatigue = drivers.length > 0
      ? drivers.reduce((s, d) => s + d.fatigueLevel, 0) / drivers.length
      : 0;

    const congestionMultiplier = 1 + avgCongestion / 40;
    const fatigueMultiplier = 1 + avgFatigue / 80;
    const peakMultiplier = isPeak ? 2.0 : 1.0;
    const vehicleMultiplier = 1 + activeVehicles.length * 0.08;

    const template = this.rollTemplate(
      congestionMultiplier * fatigueMultiplier * peakMultiplier * vehicleMultiplier
    );

    if (!template) return null;

    return this.buildIncident(template, roads, vehicles, gameMinute);
  }

  private rollTemplate(multiplier: number): IncidentTemplate | null {
    let totalProb = 0;
    const adjusted: { tpl: IncidentTemplate; p: number }[] = INCIDENT_TEMPLATES.map(tpl => {
      const p = tpl.baseProbability * multiplier;
      totalProb += p;
      return { tpl, p };
    });

    if (totalProb > 0.35) {
      const scale = 0.35 / totalProb;
      adjusted.forEach(a => { a.p *= scale; });
      totalProb = 0.35;
    }

    if (Math.random() > totalProb) return null;

    let r = Math.random() * totalProb;
    for (const a of adjusted) {
      if (r < a.p) return a.tpl;
      r -= a.p;
    }
    return adjusted[adjusted.length - 1].tpl;
  }

  private buildIncident(
    tpl: IncidentTemplate,
    roads: RoadSegment[],
    vehicles: Vehicle[],
    gameTime: number
  ): Omit<Incident, 'id' | 'resolved'> | null {
    const roadsWithCongestion = roads.filter(r => r.congestionLevel > 30);
    const pool = roadsWithCongestion.length > 0 ? roadsWithCongestion : roads;
    const road = pool[Math.floor(Math.random() * pool.length)];
    if (!road) return null;

    const activeVehicles = vehicles.filter(v => v.status === 'running');
    const vehicle = activeVehicles.length > 0
      ? activeVehicles[Math.floor(Math.random() * activeVehicles.length)]
      : null;

    const duration = tpl.minDuration + Math.floor(Math.random() * (tpl.maxDuration - tpl.minDuration));
    const impactRange = tpl.maxImpact - tpl.minImpact;
    const impact = (tpl.minImpact + Math.floor(Math.random() * (impactRange + 1))) as 1 | 2 | 3;

    const descTpl = tpl.descriptions[Math.floor(Math.random() * tpl.descriptions.length)];
    let description = descTpl;
    if (description.includes('{road}')) {
      description = description.replace('{road}', `路段${road.id}`);
    }
    if (description.includes('{vehicle}')) {
      const vname = vehicle ? vehicle.plateNumber : '运营车辆';
      description = description.replace('{vehicle}', vname);
    }

    return {
      type: tpl.type,
      segmentId: road.id,
      routeId: vehicle ? vehicle.routeId : null,
      gameTime,
      durationMinutes: duration,
      impactLevel: impact,
      description,
    };
  }
}
