import { useState } from 'react';
import { Plus, Bus, Send, Undo2, AlertTriangle, Users } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import DispatchDialog from '@/components/tools/DispatchDialog';
import type { VehicleModel, VehicleStatus } from '@/types';
import { generateId } from '@/utils/id';

const MODEL_LABEL: Record<VehicleModel, string> = {
  small: '小巴',
  medium: '中巴',
  large: '大巴',
};

const MODEL_SIZE: Record<VehicleModel, string> = {
  small: 'S',
  medium: 'M',
  large: 'L',
};

const STATUS_LABEL: Record<VehicleStatus, string> = {
  idle: '空闲',
  running: '运行',
  boarding: '靠站',
  broken: '故障',
};

const STATUS_BADGE: Record<VehicleStatus, string> = {
  idle: 'badge-neutral',
  running: 'badge-success',
  boarding: 'badge-info',
  broken: 'badge-danger',
};

const MODEL_ORDER: VehicleModel[] = ['small', 'medium', 'large'];
const NEXT_MODEL: Record<number, VehicleModel> = { 0: 'small', 1: 'medium', 2: 'large' };

function loadFillColor(percent: number): string {
  if (percent < 60) return 'bg-accent-green';
  if (percent < 90) return 'bg-accent-yellow';
  return 'bg-accent-red';
}

export default function VehiclePanel() {
  const { vehicles, routes, drivers, recallVehicle, addLog } = useGameStore();
  const [dispatchForVehicle, setDispatchForVehicle] = useState<string | null>(null);

  const addVehicle = () => {
    const count = vehicles.length;
    const model = NEXT_MODEL[count % 3];
    const capacityMap: Record<VehicleModel, number> = { small: 20, medium: 40, large: 60 };
    const platePrefix = model === 'small' ? 'K' : model === 'medium' ? 'M' : 'L';
    const num = String(count + 1).padStart(4, '0');
    const newVehicle = {
      id: generateId('vehicle'),
      plateNumber: `渝A·${platePrefix}${num}`,
      model,
      capacity: capacityMap[model],
      routeId: null,
      driverId: null,
      status: 'idle' as VehicleStatus,
      currentStationIndex: 0,
      segmentProgress: 0,
      passengers: 0,
      direction: 'forward' as const,
    };
    useGameStore.setState(state => ({ vehicles: [...state.vehicles, newVehicle] }));
    addLog('info', `新增车辆: ${newVehicle.plateNumber} (${MODEL_LABEL[model]}, ${newVehicle.capacity}座)`);
  };

  const sortedVehicles = [...vehicles].sort((a, b) => {
    const ma = MODEL_ORDER.indexOf(a.model);
    const mb = MODEL_ORDER.indexOf(b.model);
    if (ma !== mb) return ma - mb;
    return a.plateNumber.localeCompare(b.plateNumber);
  });

  const routeMap = new Map(routes.map(r => [r.id, r]));
  const driverMap = new Map(drivers.map(d => [d.id, d]));

  return (
    <div className="p-4 space-y-3">
      <button
        onClick={addVehicle}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 btn-metal"
      >
        <Plus className="w-4 h-4" />
        <span>添加车辆</span>
      </button>

      {sortedVehicles.length === 0 ? (
        <div className="mt-8 text-center py-8">
          <div className="text-4xl mb-3 opacity-60">🚌</div>
          <div className="text-sm font-medium text-text-secondary">暂无车辆</div>
          <div className="text-xs text-text-muted mt-1">点击上方按钮添加</div>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedVehicles.map(v => {
            const loadPercent = v.capacity > 0 ? Math.min(100, Math.round((v.passengers / v.capacity) * 100)) : 0;
            const route = v.routeId ? routeMap.get(v.routeId) : null;
            const driver = v.driverId ? driverMap.get(v.driverId) : null;
            const isIdle = v.status === 'idle';
            const isRunning = v.status === 'running' || v.status === 'boarding';

            return (
              <div key={v.id} className="metal-card space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-md bg-bg-secondary border border-border-metal flex items-center justify-center shrink-0 relative">
                    <Bus className="w-5 h-5 text-accent-teal" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded bg-bg-tertiary border border-border-metal text-[9px] font-bold text-text-primary flex items-center justify-center">
                      {MODEL_SIZE[v.model]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-mono font-bold text-text-primary text-sm truncate">{v.plateNumber}</div>
                      <span className={`shrink-0 badge ${STATUS_BADGE[v.status]}`}>
                        {STATUS_LABEL[v.status]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-text-secondary flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-bg-secondary border border-border-metal font-medium">
                        {MODEL_LABEL[v.model]}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Users className="w-3 h-3" />
                        {v.capacity}座
                      </span>
                      {route && (
                        <span
                          className="px-1.5 py-0.5 rounded font-medium text-white"
                          style={{ backgroundColor: route.color }}
                        >
                          {route.name}
                        </span>
                      )}
                    </div>
                    {driver && (
                      <div className="text-[11px] text-text-muted mt-0.5 truncate">
                        👤 {driver.name}（疲劳{driver.fatigueLevel}%）
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-text-muted">载客</span>
                    <span className={`font-bold ${loadPercent >= 90 ? 'text-accent-red' : loadPercent >= 60 ? 'text-accent-yellow' : 'text-accent-green'}`}>
                      {v.passengers}/{v.capacity} ({loadPercent}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${loadFillColor(loadPercent)}`}
                      style={{ width: `${loadPercent}%` }}
                    />
                  </div>
                </div>

                {v.status === 'broken' && (
                  <div className="flex items-center gap-1.5 px-2 py-1.5 bg-red-950/40 border border-red-800/50 rounded-md text-xs text-red-300">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>车辆故障，请维修</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {isIdle && (
                    <button
                      onClick={() => setDispatchForVehicle(v.id)}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium btn-primary"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>派车</span>
                    </button>
                  )}
                  {isRunning && (
                    <button
                      onClick={() => recallVehicle(v.id)}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium btn-danger"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>撤回</span>
                    </button>
                  )}
                  {v.status === 'broken' && (
                    <button
                      onClick={() => {
                        useGameStore.setState(state => ({
                          vehicles: state.vehicles.map(x => x.id === v.id ? { ...x, status: 'idle' as VehicleStatus } : x),
                        }));
                        addLog('success', `${v.plateNumber} 维修完成`);
                      }}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium btn-success"
                    >
                      🔧 <span>维修</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {dispatchForVehicle && (
        <DispatchDialog
          vehicleId={dispatchForVehicle}
          onClose={() => setDispatchForVehicle(null)}
        />
      )}
    </div>
  );
}
