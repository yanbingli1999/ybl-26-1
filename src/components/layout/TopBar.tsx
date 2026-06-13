import { Play, Pause, Save, Upload, RotateCcw, FileText, Clock, Target, Star, Users, DollarSign, Calendar } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useNavigate } from 'react-router-dom';
import { formatGameTime } from '@/utils/time';

export default function TopBar() {
  const navigate = useNavigate();
  const { game, setGameSpeed, togglePause, saveToLocal, loadFromLocal, resetAll } = useGameStore();

  const onTimeRate = game.totalTrips > 0
    ? Math.round((game.onTimeTrips / game.totalTrips) * 100)
    : 0;

  return (
    <div className="h-16 bg-bg-secondary border-b border-border-metal flex items-center px-5 gap-5 shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-accent-orange text-2xl">🚌</span>
        <span className="font-mono font-bold text-lg text-text-primary tracking-wide">山城公交调度系统</span>
      </div>

      <div className="h-9 w-px bg-border-metal" />

      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-accent-orange" />
        <span className="text-sm text-text-secondary">
          第 <span className="font-bold text-accent-orange">{game.day}</span> 天
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-accent-teal" />
        <span className="text-sm font-mono text-accent-teal">{formatGameTime(game.gameMinute)}</span>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <button
          onClick={togglePause}
          className={game.paused ? 'btn-success' : 'btn-metal'}
          title={game.paused ? '继续' : '暂停'}
        >
          {game.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
        <div className="flex items-center gap-1">
          {([1, 2, 4] as const).map(s => (
            <button
              key={s}
              onClick={() => setGameSpeed(s)}
              className={game.speed === s ? 'btn-primary' : 'btn-metal'}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="h-9 w-px bg-border-metal" />

      <div className="flex items-center gap-2">
        <div className="metal-card flex items-center gap-2 py-1.5 px-3">
          <Target className="w-4 h-4 text-accent-blue" />
          <div className="flex flex-col leading-tight">
            <span className="text-xs text-text-muted">准点率</span>
            <span className="text-sm font-bold text-text-primary">{onTimeRate}<span className="text-xs font-normal text-text-muted">%</span></span>
          </div>
        </div>

        <div className="metal-card flex items-center gap-2 py-1.5 px-3">
          <Star className="w-4 h-4 text-accent-yellow" />
          <div className="flex flex-col leading-tight">
            <span className="text-xs text-text-muted">满意度</span>
            <span className="text-sm font-bold text-text-primary">{game.satisfaction}<span className="text-xs font-normal text-text-muted">%</span></span>
          </div>
        </div>

        <div className="metal-card flex items-center gap-2 py-1.5 px-3">
          <Users className="w-4 h-4 text-accent-teal" />
          <div className="flex flex-col leading-tight">
            <span className="text-xs text-text-muted">客流量</span>
            <span className="text-sm font-bold text-text-primary">{game.totalPassengersToday.toLocaleString()}<span className="text-xs font-normal text-text-muted">人</span></span>
          </div>
        </div>

        <div className="metal-card flex items-center gap-2 py-1.5 px-3">
          <DollarSign className="w-4 h-4 text-accent-green" />
          <div className="flex flex-col leading-tight">
            <span className="text-xs text-text-muted">营收</span>
            <span className="text-sm font-bold text-text-primary">¥{game.totalRevenueToday.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="h-9 w-px bg-border-metal" />

      <div className="flex items-center gap-2">
        <button
          onClick={saveToLocal}
          className="btn-metal flex items-center gap-1.5"
          title="保存"
        >
          <Save className="w-4 h-4" />
        </button>

        <button
          onClick={() => loadFromLocal()}
          className="btn-metal flex items-center gap-1.5"
          title="加载"
        >
          <Upload className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            if (confirm('确定重置所有数据？')) resetAll();
          }}
          className="btn-metal flex items-center gap-1.5"
          title="重置"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => navigate('/report')}
          className="btn-primary flex items-center gap-1.5"
          title="日报"
        >
          <FileText className="w-4 h-4" />
          <span>日报</span>
        </button>
      </div>
    </div>
  );
}
