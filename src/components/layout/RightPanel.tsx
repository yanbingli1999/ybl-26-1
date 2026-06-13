import { useState } from 'react';
import { Route, Bus, Users, Activity } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import RoutePanel from '@/components/panels/RoutePanel';
import VehiclePanel from '@/components/panels/VehiclePanel';
import DriverPanel from '@/components/panels/DriverPanel';
import MonitorPanel from '@/components/panels/MonitorPanel';

type TabKey = 'route' | 'vehicle' | 'driver' | 'monitor';

const TABS: { key: TabKey; label: string; icon: typeof Route }[] = [
  { key: 'route', label: '线路', icon: Route },
  { key: 'vehicle', label: '车辆', icon: Bus },
  { key: 'driver', label: '司机', icon: Users },
  { key: 'monitor', label: '监控', icon: Activity },
];

export default function RightPanel() {
  const [tab, setTab] = useState<TabKey>('route');
  const drawing = useGameStore(s => s.drawing);

  return (
    <div className="w-[380px] bg-fog-gradient border-l border-border-metal flex flex-col shrink-0">
      {drawing.enabled && (
        <div className="px-3 py-2 bg-accent-orange/15 border-b border-accent-orange/30 flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded-full bg-accent-orange animate-blink" />
          <span className="text-accent-orange font-medium">画线模式：</span>
          <span className="text-text-secondary">
            点击站点连线，已选 {drawing.tempStationIds.length} 站
          </span>
        </div>
      )}

      <div className="flex border-b border-border-metal shrink-0 bg-bg-secondary/60">
        {TABS.map(t => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium transition-colors ${
                active
                  ? 'text-accent-orange border-b-2 border-accent-orange bg-accent-orange/10'
                  : 'text-text-muted hover:text-text-secondary hover:bg-bg-tertiary/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-3">
        {tab === 'route' && <RoutePanel />}
        {tab === 'vehicle' && <VehiclePanel />}
        {tab === 'driver' && <DriverPanel />}
        {tab === 'monitor' && <MonitorPanel />}
      </div>
    </div>
  );
}
