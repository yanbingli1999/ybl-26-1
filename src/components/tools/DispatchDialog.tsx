import { useState } from 'react';
import { X, Send, Bus, AlertTriangle } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import type { VehicleModel } from '../../types';

interface DispatchDialogProps {
  vehicleId: string;
  defaultRouteId?: string;
  onClose: () => void;
}

const MODEL_LABEL: Record<VehicleModel, string> = {
  small: '小型巴士',
  medium: '中型巴士',
  large: '大型巴士',
};

const MODEL_BADGE: Record<VehicleModel, string> = {
  small: 'bg-accent-green/20 text-accent-green border-accent-green/40',
  medium: 'bg-accent-blue/20 text-accent-blue border-accent-blue/40',
  large: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
};

function fatigueBarColor(level: number): string {
  if (level < 50) return 'bg-accent-green';
  if (level < 80) return 'bg-accent-yellow';
  return 'bg-accent-red';
}

function fatigueTextColor(level: number): string {
  if (level < 50) return 'text-accent-green';
  if (level < 80) return 'text-accent-yellow';
  return 'text-accent-red';
}

export default function DispatchDialog({ vehicleId, defaultRouteId, onClose }: DispatchDialogProps) {
  const { vehicles, drivers, routes, assignVehicleToRoute, dispatchVehicle } = useGameStore();
  const [routeId, setRouteId] = useState<string>(defaultRouteId || '');
  const [driverId, setDriverId] = useState<string>('');

  const vehicle = vehicles.find(v => v.id === vehicleId);

  const activeRoutes = routes.filter(r => r.active);
  const availableDrivers = drivers.filter(
    d => d.status === 'resting' && d.fatigueLevel < 80
  );

  const canDispatch = routeId && driverId && vehicle;

  const handleConfirm = () => {
    if (!canDispatch) return;
    assignVehicleToRoute(vehicleId, routeId, driverId);
    dispatchVehicle(vehicleId);
    onClose();
  };

  if (!vehicle) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="w-[380px] metal-card p-0 overflow-hidden">
        <div className="px-4 py-3 flex items-center gap-2 border-b border-border-metal bg-bg-secondary/50">
          <div className="w-8 h-8 rounded-md bg-accent-orange/20 flex items-center justify-center">
            <Bus className="w-4 h-4 text-accent-orange" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-sm text-text-primary">派车调度</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-bg-tertiary text-text-secondary hover:text-text-primary transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="p-3 bg-bg-secondary/40 rounded-md border border-border-metal">
            <div className="text-[10px] text-text-muted uppercase tracking-wider mb-2">车辆信息</div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-bg-tertiary border border-border-metal flex items-center justify-center">
                <Bus className="w-5 h-5 text-text-secondary" />
              </div>
              <div className="flex-1">
                <div className="font-bold text-text-primary">{vehicle.plateNumber}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${MODEL_BADGE[vehicle.model]}`}>
                    {MODEL_LABEL[vehicle.model]}
                  </span>
                  <span className="text-xs text-text-muted">容量 {vehicle.capacity}人</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              选择线路
              <span className="ml-1 text-text-muted font-normal">（仅启用中）</span>
            </label>
            {activeRoutes.length === 0 ? (
              <div className="p-3 rounded-md border border-dashed border-accent-yellow/40 bg-accent-yellow/5 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-accent-yellow mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-medium text-accent-yellow">暂无可用线路</div>
                  <div className="text-[10px] text-text-muted mt-0.5">请先创建并启用线路</div>
                </div>
              </div>
            ) : (
              <select
                value={routeId}
                onChange={e => setRouteId(e.target.value)}
                className="input-metal select"
              >
                <option value="">-- 请选择线路 --</option>
                {activeRoutes.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name}（{r.stationIds.length}站，¥{r.fare}）
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              选择司机
              <span className="ml-1 text-text-muted font-normal">（休息中 & 疲劳度 &lt; 80%）</span>
            </label>
            {availableDrivers.length === 0 ? (
              <div className="p-3 rounded-md border border-dashed border-accent-yellow/40 bg-accent-yellow/5 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-accent-yellow mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-medium text-accent-yellow">暂无可用司机</div>
                  <div className="text-[10px] text-text-muted mt-0.5">请等待司机休息或疲劳度降低</div>
                </div>
              </div>
            ) : (
              <select
                value={driverId}
                onChange={e => setDriverId(e.target.value)}
                className="input-metal select"
              >
                <option value="">-- 请选择司机 --</option>
                {availableDrivers.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name}（疲劳度 {d.fatigueLevel}%）
                  </option>
                ))}
              </select>
            )}
          </div>

          {driverId && (
            <div className="p-3 bg-bg-secondary/40 rounded-md border border-border-metal">
              {(() => {
                const d = availableDrivers.find(x => x.id === driverId);
                if (!d) return null;
                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-text-primary">{d.name}</span>
                      <span className="text-[10px] text-text-muted">今日工作 {d.todayWorkMinutes} 分钟</span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-text-muted">疲劳度</span>
                        <span className={`font-medium ${fatigueTextColor(d.fatigueLevel)}`}>
                          {d.fatigueLevel}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-bg-primary border border-border-metal overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${fatigueBarColor(d.fatigueLevel)}`}
                          style={{ width: `${Math.min(100, d.fatigueLevel)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        <div className="px-4 py-3 bg-bg-secondary/30 border-t border-border-metal flex gap-2">
          <button
            onClick={onClose}
            className="btn-metal flex-1"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={!canDispatch}
            className="btn-primary flex-1 flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>确认派车</span>
          </button>
        </div>
      </div>
    </div>
  );
}
