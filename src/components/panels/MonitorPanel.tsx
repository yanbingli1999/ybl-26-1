import { useMemo } from 'react';
import { AlertTriangle, Users, Activity, Thermometer, Car, BarChart3 } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import type { IncidentType } from '@/types';

function congestionFillColor(level: number): string {
  if (level < 30) return 'bg-accent-green';
  if (level < 60) return 'bg-accent-yellow';
  return 'bg-accent-red';
}

function congestionTextColor(level: number): string {
  if (level < 30) return 'text-accent-green';
  if (level < 60) return 'text-accent-yellow';
  return 'text-accent-red';
}

function fatigueFillColor(level: number): string {
  if (level < 50) return 'bg-accent-green';
  if (level < 80) return 'bg-accent-yellow';
  return 'bg-accent-red';
}

const INCIDENT_TYPE_LABEL: Record<IncidentType, string> = {
  congestion: '拥堵',
  accident: '事故',
  breakdown: '故障',
  weather: '天气',
};

export default function MonitorPanel() {
  const { roads, stations, incidents, drivers, logs } = useGameStore();

  const stationMap = useMemo(() => new Map(stations.map(s => [s.id, s])), [stations]);

  const topCongestion = useMemo(() => {
    return [...roads]
      .sort((a, b) => b.congestionLevel - a.congestionLevel)
      .slice(0, 5);
  }, [roads]);

  const topWaitingStations = useMemo(() => {
    return [...stations]
      .sort((a, b) => b.waitPassengers - a.waitPassengers)
      .slice(0, 5);
  }, [stations]);

  const topFatigueDrivers = useMemo(() => {
    return [...drivers]
      .sort((a, b) => b.fatigueLevel - a.fatigueLevel)
      .slice(0, 3);
  }, [drivers]);

  const incidentCount = incidents.filter(i => !i.resolved).length;
  const warningLogs = logs.filter(l => l.type === 'warning').length;

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="metal-card">
          <div className="flex items-center gap-1.5 text-accent-red mb-1.5">
            <Car className="w-3.5 h-3.5" />
            <span className="text-xs font-bold">事故总数</span>
          </div>
          <div className="text-2xl font-bold text-accent-red">{incidentCount}</div>
        </div>
        <div className="metal-card">
          <div className="flex items-center gap-1.5 text-accent-yellow mb-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="text-xs font-bold">警告数</span>
          </div>
          <div className="text-2xl font-bold text-accent-yellow">{warningLogs}</div>
        </div>
      </div>

      <div className="metal-card">
        <div className="flex items-center gap-1.5 mb-3">
          <Thermometer className="w-4 h-4 text-accent-red" />
          <span className="text-sm font-bold text-text-primary">道路拥堵排行</span>
        </div>
        <div className="space-y-2">
          {topCongestion.length === 0 ? (
            <div className="text-xs text-text-muted py-2 text-center bg-bg-secondary/50 rounded-md">暂无数据</div>
          ) : topCongestion.map((road, i) => {
            const from = stationMap.get(road.fromStationId);
            const to = stationMap.get(road.toStationId);
            return (
              <div key={road.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-5 h-5 rounded bg-red-950/60 text-accent-red text-[10px] font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-xs text-text-secondary truncate">
                      {from?.name || '?'} → {to?.name || '?'}
                    </span>
                  </div>
                  <span className={`text-xs font-bold shrink-0 ${congestionTextColor(road.congestionLevel)}`}>
                    {road.congestionLevel}%
                  </span>
                </div>
                <div className="progress-track h-1.5">
                  <div
                    className={`progress-fill ${congestionFillColor(road.congestionLevel)}`}
                    style={{ width: `${road.congestionLevel}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="metal-card">
        <div className="flex items-center gap-1.5 mb-3">
          <Users className="w-4 h-4 text-accent-blue" />
          <span className="text-sm font-bold text-text-primary">站点等待排行</span>
        </div>
        <div className="space-y-2">
          {topWaitingStations.length === 0 ? (
            <div className="text-xs text-text-muted py-2 text-center bg-bg-secondary/50 rounded-md">暂无数据</div>
          ) : topWaitingStations.map((station, i) => (
            <div key={station.id} className="flex items-center gap-2">
              <span className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center shrink-0 ${
                station.waitPassengers > 15 ? 'bg-red-950/60 text-accent-red' :
                station.waitPassengers > 8 ? 'bg-yellow-950/60 text-accent-yellow' : 'bg-blue-950/60 text-accent-blue'
              }`}>
                {i + 1}
              </span>
              <span className="text-xs text-text-secondary flex-1 truncate">{station.name}</span>
              <div className="flex items-center gap-1 shrink-0">
                <Users className="w-3 h-3 text-text-muted" />
                <span className={`text-xs font-bold ${
                  station.waitPassengers > 15 ? 'text-accent-red' :
                  station.waitPassengers > 8 ? 'text-accent-yellow' : 'text-text-secondary'
                }`}>
                  {station.waitPassengers}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="metal-card">
        <div className="flex items-center gap-1.5 mb-3">
          <Activity className="w-4 h-4 text-accent-orange" />
          <span className="text-sm font-bold text-text-primary">司机疲劳预警</span>
        </div>
        <div className="space-y-2.5">
          {topFatigueDrivers.length === 0 ? (
            <div className="text-xs text-text-muted py-2 text-center bg-bg-secondary/50 rounded-md">暂无数据</div>
          ) : topFatigueDrivers.map((driver, i) => {
            const warn = driver.fatigueLevel >= 80;
            const mid = driver.fatigueLevel >= 50 && driver.fatigueLevel < 80;
            return (
              <div key={driver.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center shrink-0 ${
                      warn ? 'bg-red-950/60 text-accent-red' :
                      mid ? 'bg-yellow-950/60 text-accent-yellow' : 'bg-green-950/60 text-accent-green'
                    }`}>
                      {i + 1}
                    </span>
                    <span className={`text-xs font-medium ${
                      warn ? 'text-accent-red' : mid ? 'text-accent-yellow' : 'text-text-secondary'
                    }`}>
                      {driver.name}
                    </span>
                  </div>
                  <span className={`text-xs font-bold ${
                    warn ? 'text-accent-red' : mid ? 'text-accent-yellow' : 'text-accent-green'
                  }`}>
                    {driver.fatigueLevel}%
                  </span>
                </div>
                <div className="progress-track h-1.5">
                  <div
                    className={`progress-fill ${fatigueFillColor(driver.fatigueLevel)}`}
                    style={{ width: `${Math.min(100, driver.fatigueLevel)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="metal-card">
        <div className="flex items-center gap-1.5 mb-3">
          <BarChart3 className="w-4 h-4 text-text-secondary" />
          <span className="text-xs font-bold text-text-primary">事件统计</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="bg-bg-secondary/50 rounded-md p-2 border border-border-metal">
            <div className="text-lg font-bold text-accent-red">{incidentCount}</div>
            <div className="text-[10px] text-text-muted">事故总数</div>
          </div>
          <div className="bg-bg-secondary/50 rounded-md p-2 border border-border-metal">
            <div className="text-lg font-bold text-accent-yellow">{warningLogs}</div>
            <div className="text-[10px] text-text-muted">警告数</div>
          </div>
        </div>
        {incidents.filter(i => !i.resolved).length > 0 && (
          <div className="mt-3 space-y-1">
            {incidents.filter(i => !i.resolved).slice(0, 3).map(inc => (
              <div key={inc.id} className="text-[11px] text-text-secondary bg-bg-secondary/50 rounded-md px-2 py-1 border border-border-metal">
                <span className={`inline-block px-1 rounded mr-1 font-medium ${
                  inc.impactLevel === 3 ? 'bg-red-950/60 text-accent-red' :
                  inc.impactLevel === 2 ? 'bg-yellow-950/60 text-accent-yellow' : 'bg-blue-950/60 text-accent-blue'
                }`}>
                  {INCIDENT_TYPE_LABEL[inc.type]}
                </span>
                {inc.description.slice(0, 20)}...
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
