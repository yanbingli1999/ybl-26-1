import { Coffee, User, Clock, AlertTriangle, Briefcase } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import type { DriverStatus } from '@/types';

const STATUS_LABEL: Record<DriverStatus, string> = {
  onDuty: '值勤',
  resting: '休息',
  offDuty: '下班',
};

const STATUS_BADGE: Record<DriverStatus, string> = {
  onDuty: 'badge-success',
  resting: 'badge-neutral',
  offDuty: 'badge-warning',
};

function fatigueTextColor(level: number): string {
  if (level < 50) return 'text-accent-green';
  if (level < 80) return 'text-accent-yellow';
  return 'text-accent-red';
}

function fatigueBarColor(level: number): string {
  if (level < 50) return 'bg-accent-green';
  if (level < 80) return 'bg-accent-yellow';
  return 'bg-accent-red';
}

export default function DriverPanel() {
  const { drivers, vehicles, forceRestDriver, addLog, setDriverState } = useGameStore();

  const vehicleMap = new Map(vehicles.map(v => [v.id, v]));

  const handleAssignDuty = (driverId: string) => {
    setDriverState(driverId, { status: 'resting', currentVehicleId: null });
    const driver = drivers.find(d => d.id === driverId);
    if (driver) addLog('info', `司机${driver.name}已安排上岗（待分配车辆）`);
  };

  return (
    <div className="p-4 space-y-3">
      {drivers.length === 0 ? (
        <div className="mt-8 text-center py-8">
          <div className="text-4xl mb-3 opacity-60">👥</div>
          <div className="text-sm font-medium text-text-secondary">暂无司机</div>
        </div>
      ) : (
        <div className="space-y-3">
          {drivers.map(d => {
            const vehicle = d.currentVehicleId ? vehicleMap.get(d.currentVehicleId) : null;
            const isOnDuty = d.status === 'onDuty';
            const isResting = d.status === 'resting';
            const isOffDuty = d.status === 'offDuty';
            const fatigueWarn = d.fatigueLevel >= 80;
            return (
              <div
                key={d.id}
                className={`metal-card space-y-3 ${fatigueWarn ? 'border-red-700/50' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-bg-secondary border border-border-metal flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-accent-teal" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-text-primary text-sm">{d.name}</span>
                        <span className="badge badge-info">{d.experienceYears}年驾龄</span>
                      </div>
                      <span className={`shrink-0 badge ${STATUS_BADGE[d.status]}`}>
                        {STATUS_LABEL[d.status]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-text-secondary">
                      <span className="flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {d.todayWorkMinutes}分钟
                      </span>
                    </div>
                    {vehicle && (
                      <div className="text-[11px] text-text-muted mt-0.5 truncate">
                        🚌 {vehicle.plateNumber}
                      </div>
                    )}
                    {fatigueWarn && !vehicle && (
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-accent-red font-medium">
                        <AlertTriangle className="w-3 h-3" />
                        疲劳过度，强制休息
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-text-muted">疲劳度</span>
                    <span className={`font-bold ${fatigueTextColor(d.fatigueLevel)}`}>
                      {d.fatigueLevel}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${fatigueBarColor(d.fatigueLevel)}`}
                      style={{ width: `${Math.min(100, d.fatigueLevel)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isOnDuty && (
                    <button
                      onClick={() => forceRestDriver(d.id)}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium btn-danger"
                    >
                      <Coffee className="w-3.5 h-3.5" />
                      <span>强制休息</span>
                    </button>
                  )}
                  {isResting && (
                    <button
                      onClick={() => handleAssignDuty(d.id)}
                      disabled={d.fatigueLevel >= 80}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium btn-success disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>安排上岗</span>
                    </button>
                  )}
                  {isOffDuty && (
                    <button
                      onClick={() => handleAssignDuty(d.id)}
                      disabled={d.fatigueLevel >= 80}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium btn-success disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>安排上岗</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
