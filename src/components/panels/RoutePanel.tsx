import { useState } from 'react';
import { Pencil, Plus, Trash2, Play, Pause, Users, Bus } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import DispatchDialog from '@/components/tools/DispatchDialog';

export default function RoutePanel() {
  const {
    routes,
    vehicles,
    enableDrawing,
    deleteRoute,
    setGame,
  } = useGameStore();
  const [dispatchConfig, setDispatchConfig] = useState<{ vehicleId: string; routeId: string } | null>(null);

  const idleVehicles = vehicles.filter(v => v.status === 'idle' && !v.routeId);

  const toggleActive = (id: string) => {
    setGame({});
    useGameStore.setState(state => ({
      routes: state.routes.map(r => r.id === id ? { ...r, active: !r.active } : r),
    }));
  };

  return (
    <div className="p-4 space-y-3">
      <button
        onClick={enableDrawing}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 btn-primary"
      >
        <Pencil className="w-4 h-4" />
        <span>新建线路 (画线模式)</span>
      </button>

      {routes.length === 0 ? (
        <div className="mt-8 text-center py-8">
          <div className="text-4xl mb-3 opacity-60">🗺️</div>
          <div className="text-sm font-medium text-text-secondary">暂无线路</div>
          <div className="text-xs text-text-muted mt-1">点击上方按钮开始绘制线路</div>
        </div>
      ) : (
        <div className="space-y-3">
          {routes.map(route => {
            const assignedVehicles = vehicles.filter(v => v.routeId === route.id);
            const runningCount = assignedVehicles.filter(v => v.status === 'running' || v.status === 'boarding').length;

            return (
              <div key={route.id} className="metal-card overflow-hidden p-0">
                <div className="flex gap-0">
                  <div
                    className="w-[6px] shrink-0 rounded-l-lg my-2 ml-2"
                    style={{ backgroundColor: route.color }}
                  />
                  <div className="flex-1 p-3 pl-3 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-lg font-semibold text-text-primary">
                            {route.name}
                          </span>
                          <span className="text-sm text-accent-orange font-bold">¥{route.fare}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-text-secondary flex-wrap">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {route.stationIds.length}站
                          </span>
                          <span className="flex items-center gap-1">
                            <Bus className="w-3 h-3" />
                            {runningCount}/{assignedVehicles.length}辆
                          </span>
                          {route.active ? (
                            <span className="badge badge-success">运行中</span>
                          ) : (
                            <span className="badge badge-neutral">已停驶</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => toggleActive(route.id)}
                        className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium transition ${
                          route.active
                            ? 'btn-danger'
                            : 'btn-success'
                        }`}
                      >
                        {route.active ? (
                          <><Pause className="w-3.5 h-3.5" />停驶</>
                        ) : (
                          <><Play className="w-3.5 h-3.5" />启用</>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          const vehicle = idleVehicles[0];
                          if (vehicle) setDispatchConfig({ vehicleId: vehicle.id, routeId: route.id });
                        }}
                        disabled={idleVehicles.length === 0 || !route.active}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md text-xs font-medium btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>加车 ({idleVehicles.length})</span>
                      </button>
                      <button
                        onClick={() => deleteRoute(route.id)}
                        className="px-2 py-2 rounded-md btn-danger text-xs"
                        title="删除线路"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {dispatchConfig && (
        <DispatchDialog
          vehicleId={dispatchConfig.vehicleId}
          defaultRouteId={dispatchConfig.routeId}
          onClose={() => setDispatchConfig(null)}
        />
      )}
    </div>
  );
}
