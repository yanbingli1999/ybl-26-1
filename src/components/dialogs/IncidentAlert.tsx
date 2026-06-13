import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Car,
  CloudRain,
  Wrench,
  TimerReset,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import type { Incident, IncidentType, ImpactLevel } from '@/types';

const TYPE_CONFIG: Record<IncidentType, { icon: typeof AlertTriangle; label: string }> = {
  congestion: {
    icon: Car,
    label: '拥堵',
  },
  accident: {
    icon: AlertTriangle,
    label: '事故',
  },
  breakdown: {
    icon: Wrench,
    label: '故障',
  },
  weather: {
    icon: CloudRain,
    label: '天气',
  },
};

const IMPACT_LABEL: Record<ImpactLevel, string> = {
  1: '轻微',
  2: '中等',
  3: '严重',
};

const IMPACT_COLOR: Record<ImpactLevel, string> = {
  1: 'badge-success',
  2: 'badge-warning',
  3: 'badge-danger',
};

const IMPACT_ICON_BG: Record<ImpactLevel, string> = {
  1: 'bg-green-950/60 text-accent-green border-green-800/50',
  2: 'bg-yellow-950/60 text-accent-yellow border-yellow-800/50',
  3: 'bg-red-950/60 text-accent-red border-red-800/50',
};

function formatMinutes(mins: number): string {
  if (mins < 0) mins = 0;
  const m = Math.floor(mins);
  if (m < 60) return `${m}分钟`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm > 0 ? `${h}时${rm}分` : `${h}小时`;
}

interface IncidentCardProps {
  incident: Incident;
  currentGameMinute: number;
  onResolve: () => void;
  onTimeout: () => void;
}

function IncidentCard({ incident, currentGameMinute, onResolve, onTimeout }: IncidentCardProps) {
  const cfg = TYPE_CONFIG[incident.type];
  const Icon = cfg.icon;
  const passed = currentGameMinute - incident.gameTime;
  const remaining = incident.durationMinutes - passed;
  const totalDuration = incident.durationMinutes;
  const progress = totalDuration > 0 ? Math.max(0, Math.min(1, passed / totalDuration)) : 0;
  const [dismissed, setDismissed] = useState(false);
  const timeoutCalled = useRef(false);

  useEffect(() => {
    if (remaining <= 0 && !timeoutCalled.current) {
      timeoutCalled.current = true;
      onTimeout();
    }
  }, [remaining, onTimeout]);

  if (dismissed || incident.resolved) return null;

  const handleResolve = () => {
    setDismissed(true);
    onResolve();
  };

  const progressFillColor = progress > 0.8 ? 'bg-accent-red' : progress > 0.5 ? 'bg-accent-yellow' : 'bg-accent-green';
  const remainingTextColor = remaining < 5 ? 'text-accent-red' : remaining < 15 ? 'text-accent-yellow' : 'text-text-primary';

  return (
    <div className="metal-card animate-in slide-in-from-right duration-300">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 border ${IMPACT_ICON_BG[incident.impactLevel]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-bold text-text-primary">{cfg.label}告警</span>
            <span className={`badge ${IMPACT_COLOR[incident.impactLevel]}`}>
              {IMPACT_LABEL[incident.impactLevel]}
            </span>
          </div>
          <div className="text-xs text-text-secondary mb-0.5">
            {incident.description}
          </div>
          <div className="text-[11px] text-text-muted">
            影响车辆通行速度 {incident.impactLevel * 10}%
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center gap-2 mb-2">
          <TimerReset className="w-3.5 h-3.5 text-text-muted" />
          <div className="text-[11px] text-text-muted flex-1">
            剩余处理时间 · 影响{incident.durationMinutes}分钟
          </div>
          <span className={`text-[11px] font-bold ${remainingTextColor}`}>
            {formatMinutes(remaining)}
          </span>
        </div>
        <div className="progress-track mb-3">
          <div
            className={`progress-fill ${progressFillColor}`}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <button
          onClick={handleResolve}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-md btn-primary text-xs font-semibold"
        >
          <span>立即处理</span>
        </button>
      </div>
    </div>
  );
}

export default function IncidentAlert() {
  const {
    incidents,
    game,
    resolveIncident,
    setGame,
    addLog,
  } = useGameStore();

  const currentMinute = game.gameMinute;

  const activeIncidents = useMemo(
    () => incidents.filter(i => !i.resolved).sort((a, b) => a.gameTime - b.gameTime),
    [incidents]
  );

  const handleResolve = (id: string, inc: Incident) => {
    resolveIncident(id);
    addLog('info', `手动处理了${TYPE_CONFIG[inc.type].label}事故`);
  };

  const handleTimeout = (id: string, inc: Incident) => {
    const penalty = inc.impactLevel * 50;
    resolveIncident(id);
    setGame({
      money: Math.max(0, game.money - penalty),
      satisfaction: Math.max(0, game.satisfaction - inc.impactLevel * 2),
    });
    addLog(
      'danger',
      `${TYPE_CONFIG[inc.type].label}事故处理超时，扣除¥${penalty}，满意度-${inc.impactLevel * 2}`
    );
  };

  return (
    <div
      className="fixed z-30 flex flex-col gap-2 w-80 pointer-events-none"
      style={{ top: 80, right: 400 }}
    >
      <div className="pointer-events-auto flex flex-col gap-2">
        {activeIncidents.map(inc => (
          <IncidentCard
            key={inc.id}
            incident={inc}
            currentGameMinute={currentMinute}
            onResolve={() => handleResolve(inc.id, inc)}
            onTimeout={() => handleTimeout(inc.id, inc)}
          />
        ))}
      </div>
    </div>
  );
}
