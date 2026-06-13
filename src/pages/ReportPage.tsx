import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  DollarSign,
  Clock,
  Star,
  Route,
  Bus,
  Briefcase,
  AlertTriangle,
  Trophy,
  Medal,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import PassengerChart from '@/components/report/PassengerChart';
import type { IncidentType } from '@/types';

interface StatCardProps {
  icon: typeof Users;
  label: string;
  value: string | number;
  suffix?: string;
  iconColor: string;
}

function StatCard({ icon: Icon, label, value, suffix, iconColor }: StatCardProps) {
  return (
    <div className="metal-card">
      <div className="flex items-start gap-3">
        <div className={`w-11 h-11 rounded-md bg-bg-secondary border border-border-metal flex items-center justify-center shrink-0 ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-text-muted mb-1">{label}</div>
          <div className="text-2xl font-bold text-text-primary leading-none">
            {value}
            {suffix && <span className="text-sm font-medium text-text-secondary ml-0.5">{suffix}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

const INCIDENT_LABEL: Record<IncidentType, string> = {
  congestion: '拥堵',
  accident: '事故',
  breakdown: '故障',
  weather: '天气',
};

const INCIDENT_COLOR: Record<IncidentType, string> = {
  congestion: 'badge-warning',
  accident: 'badge-danger',
  breakdown: 'badge-neutral',
  weather: 'badge-info',
};

export default function ReportPage() {
  const navigate = useNavigate();
  const {
    game,
    routes,
    vehicles,
    drivers,
    incidents,
    resetDailyStats,
  } = useGameStore();

  const onTimeRate = game.totalTrips > 0
    ? Math.round((game.onTimeTrips / game.totalTrips) * 100)
    : 0;

  const totalDriverMinutes = drivers.reduce((s, d) => s + d.todayWorkMinutes, 0);
  const totalDriverHours = Math.floor(totalDriverMinutes / 60);
  const totalDriverRemMin = totalDriverMinutes % 60;

  const routeEfficiency = useMemo(() => {
    return routes.map(r => {
      const vs = vehicles.filter(v => v.routeId === r.id);
      const totalPassengers = vs.reduce((s, v) => s + v.passengers, 0);
      const perVehicle = vs.length > 0 ? totalPassengers / vs.length : 0;
      return { route: r, assigned: vs.length, totalPassengers, perVehicle };
    }).sort((a, b) => b.perVehicle - a.perVehicle);
  }, [routes, vehicles]);

  const driverRanking = useMemo(() => {
    return [...drivers].sort((a, b) => {
      if (b.todayWorkMinutes !== a.todayWorkMinutes) return b.todayWorkMinutes - a.todayWorkMinutes;
      return a.fatigueLevel - b.fatigueLevel;
    });
  }, [drivers]);

  const sortedIncidents = useMemo(() => {
    return [...incidents].sort((a, b) => b.gameTime - a.gameTime);
  }, [incidents]);

  const handleNextDay = () => {
    resetDailyStats();
    navigate('/');
  };

  const rankColor = (i: number) =>
    i === 0 ? 'text-accent-orange' : i === 1 ? 'text-text-secondary' : i === 2 ? 'text-accent-yellow' : 'text-text-secondary';

  const rankBadgeBg = (i: number) =>
    i === 0 ? 'bg-orange-950/60 text-accent-orange border-orange-800/50' :
    i === 1 ? 'bg-slate-700/60 text-text-secondary border-slate-600/50' :
    i === 2 ? 'bg-yellow-950/60 text-accent-yellow border-yellow-800/50' :
    'bg-bg-secondary text-text-muted border-border-metal';

  return (
    <div className="min-h-screen bg-bg-primary overflow-y-auto p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 btn-metal"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">返回调度</span>
          </button>
          <div className="flex-1" />
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">
            第 <span className="text-accent-orange">{game.day}</span> 天 运营日报
          </h1>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <StatCard
            icon={Users}
            label="总客流"
            value={game.totalPassengersToday.toLocaleString()}
            suffix="人次"
            iconColor="text-accent-blue"
          />
          <StatCard
            icon={DollarSign}
            label="总营收"
            value={`¥${game.totalRevenueToday.toLocaleString()}`}
            iconColor="text-accent-green"
          />
          <StatCard
            icon={Clock}
            label="平均准点率"
            value={onTimeRate}
            suffix="%"
            iconColor="text-accent-teal"
          />
          <StatCard
            icon={Star}
            label="平均满意度"
            value={game.satisfaction}
            suffix="%"
            iconColor="text-accent-yellow"
          />
          <StatCard
            icon={Route}
            label="线路数"
            value={routes.length}
            suffix="条"
            iconColor="text-accent-orange"
          />
          <StatCard
            icon={Bus}
            label="车辆数"
            value={vehicles.length}
            suffix="辆"
            iconColor="text-accent-teal"
          />
          <StatCard
            icon={Briefcase}
            label="司机工时"
            value={`${totalDriverHours}h${totalDriverRemMin}m`}
            iconColor="text-accent-blue"
          />
          <StatCard
            icon={AlertTriangle}
            label="事故数"
            value={incidents.length}
            suffix="起"
            iconColor="text-accent-red"
          />
        </div>

        <div className="metal-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-accent-blue" />
            <h2 className="text-lg font-bold text-text-primary">24小时客流曲线</h2>
          </div>
          <PassengerChart data={game.hourlyPassengers} />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="metal-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-accent-yellow" />
              <h2 className="text-lg font-bold text-text-primary">线路效率排行</h2>
              <span className="text-xs text-text-muted ml-auto">按每车客流排序</span>
            </div>
            {routeEfficiency.length === 0 ? (
              <div className="py-12 text-center text-sm text-text-muted">
                暂无线路数据
              </div>
            ) : (
              <div className="space-y-2">
                {routeEfficiency.map((item, i) => (
                  <div
                    key={item.route.id}
                    className="flex items-center gap-3 p-3 rounded-md bg-bg-secondary/50 border border-border-metal"
                  >
                    <span className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-sm shrink-0 border ${rankBadgeBg(i)}`}>
                      {i + 1}
                    </span>
                    <div
                      className="w-[6px] h-10 rounded-md shrink-0"
                      style={{ backgroundColor: item.route.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-text-primary text-sm truncate">
                        {item.route.name}
                      </div>
                      <div className="text-xs text-text-muted">
                        {item.route.stationIds.length}站 · {item.assigned}辆车
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`font-bold text-sm ${rankColor(i)}`}>
                        {item.perVehicle.toFixed(1)}
                      </div>
                      <div className="text-[10px] text-text-muted">人/车</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="metal-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Medal className="w-5 h-5 text-accent-orange" />
              <h2 className="text-lg font-bold text-text-primary">司机表现排行</h2>
              <span className="text-xs text-text-muted ml-auto">按今日工时排序</span>
            </div>
            <div className="space-y-2">
              {driverRanking.map((d, i) => (
                <div
                  key={d.id}
                  className="flex items-center gap-3 p-3 rounded-md bg-bg-secondary/50 border border-border-metal"
                >
                  <span className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-sm shrink-0 border ${rankBadgeBg(i)}`}>
                    {i + 1}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-bg-secondary border border-border-metal flex items-center justify-center shrink-0 text-sm font-semibold text-accent-teal">
                    {d.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-text-primary text-sm">
                      {d.name}
                    </div>
                    <div className="text-xs text-text-muted">
                      {d.experienceYears}年驾龄 · 疲劳度 {d.fatigueLevel}%
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-bold text-sm ${rankColor(i)}`}>
                      {Math.floor(d.todayWorkMinutes / 60)}h{d.todayWorkMinutes % 60}m
                    </div>
                    <div className="text-[10px] text-text-muted">工时</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {sortedIncidents.length > 0 && (
          <div className="metal-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-accent-red" />
              <h2 className="text-lg font-bold text-text-primary">事故列表</h2>
              <span className="text-xs text-text-muted ml-auto">共 {incidents.length} 起</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-text-muted border-b border-border-metal">
                    <th className="text-left font-medium py-3 px-3">时间</th>
                    <th className="text-left font-medium py-3 px-3">类型</th>
                    <th className="text-left font-medium py-3 px-3">影响等级</th>
                    <th className="text-left font-medium py-3 px-3">描述</th>
                    <th className="text-left font-medium py-3 px-3">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedIncidents.map(inc => (
                    <tr key={inc.id} className="border-b border-border-metal/50">
                      <td className="py-3 px-3 font-mono text-xs text-text-secondary">
                        {Math.floor(inc.gameTime / 60).toString().padStart(2, '0')}:
                        {(inc.gameTime % 60).toString().padStart(2, '0')}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`badge ${INCIDENT_COLOR[inc.type]}`}>
                          {INCIDENT_LABEL[inc.type]}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`badge ${
                          inc.impactLevel === 3 ? 'badge-danger' :
                          inc.impactLevel === 2 ? 'badge-warning' :
                          'badge-success'
                        }`}>
                          {inc.impactLevel === 3 ? '严重' : inc.impactLevel === 2 ? '中等' : '轻微'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-text-secondary max-w-md truncate">
                        {inc.description}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`badge ${inc.resolved ? 'badge-success' : 'badge-danger'}`}>
                          {inc.resolved ? '已处理' : '未处理'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center pt-4 pb-8">
          <button
            onClick={handleNextDay}
            className="flex items-center gap-1.5 px-8 py-3 btn-primary text-sm font-semibold"
          >
            <span>🌅 开始新的一天</span>
          </button>
        </div>
      </div>
    </div>
  );
}
