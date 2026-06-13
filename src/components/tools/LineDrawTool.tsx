import { useState, useMemo } from 'react';
import { X, Undo2, Pencil } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

const PRESET_COLORS = [
  '#ef4444', '#ff8c42', '#fbbf24', '#10b981',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
];

export default function LineDrawTool() {
  const {
    drawing,
    stations,
    disableDrawing,
    createRoute,
    removeTempStation,
    resetTempStation,
  } = useGameStore();

  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [fare, setFare] = useState(2);

  const stationMap = useMemo(() => new Map(stations.map(s => [s.id, s])), [stations]);

  if (!drawing.enabled) return null;

  const canConfirm = drawing.tempStationIds.length >= 2;

  const handleConfirm = () => {
    if (!canConfirm) return;
    createRoute(name.trim() || `线路${Date.now()}`, color, fare);
    disableDrawing();
    setName('');
    setColor(PRESET_COLORS[0]);
    setFare(2);
  };

  const handleCancel = () => {
    disableDrawing();
    resetTempStation();
    setName('');
    setColor(PRESET_COLORS[0]);
    setFare(2);
  };

  const handleRemoveIndex = (idx: number) => {
    const newIds = drawing.tempStationIds.filter((_, i) => i !== idx);
    resetTempStation();
    newIds.forEach(id => useGameStore.getState().addTempStation(id));
  };

  return (
    <div className="absolute top-4 left-4 w-[320px] metal-card-hl z-20">
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border-metal">
        <div className="w-7 h-7 rounded-md bg-accent-orange/20 flex items-center justify-center">
          <Pencil className="w-4 h-4 text-accent-orange" />
        </div>
        <span className="font-semibold text-sm text-text-primary">画线工具</span>
        <div className="flex-1" />
        <button
          onClick={handleCancel}
          className="p-1 rounded hover:bg-bg-tertiary text-text-secondary hover:text-text-primary transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3 max-h-[60vh] overflow-auto">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-text-secondary">
              已选站点 ({drawing.tempStationIds.length})
            </label>
            <button
              onClick={removeTempStation}
              disabled={drawing.tempStationIds.length === 0}
              className="flex items-center gap-1 text-xs text-text-muted hover:text-accent-orange disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>撤销上一站</span>
            </button>
          </div>
          {drawing.tempStationIds.length === 0 ? (
            <div className="text-xs text-text-muted py-5 text-center border-2 border-dashed border-border-metal rounded-md bg-bg-primary/50">
              请在地图上依次点击站点
            </div>
          ) : (
            <div className="space-y-1">
              {drawing.tempStationIds.map((sid, i) => {
                const s = stationMap.get(sid);
                return (
                  <div
                    key={`${sid}-${i}`}
                    className="flex items-center gap-2 px-2.5 py-1.5 bg-bg-secondary/60 rounded-md group"
                  >
                    <span
                      className="w-5 h-5 flex items-center justify-center text-[10px] font-bold rounded-full shrink-0 text-bg-primary"
                      style={{ backgroundColor: color }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-sm text-text-primary flex-1 truncate">{s?.name || sid}</span>
                    <button
                      onClick={() => handleRemoveIndex(i)}
                      className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-accent-red transition p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">线路名称</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="例如：101路"
            className="input-metal"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">线路颜色</label>
          <div className="grid grid-cols-8 gap-1.5">
            {PRESET_COLORS.map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full border-2 transition ${
                  color === c
                    ? 'border-white scale-110 shadow-lg'
                    : 'border-transparent hover:scale-105 hover:border-white/40'
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">票价 (元)</label>
          <input
            type="number"
            min={1}
            max={100}
            value={fare}
            onChange={e => setFare(Number(e.target.value) || 0)}
            className="input-metal"
          />
        </div>
      </div>

      <div className="pt-3 mt-3 border-t border-border-metal flex gap-2">
        <button
          onClick={handleCancel}
          className="btn-danger flex-1"
        >
          取消
        </button>
        <button
          onClick={handleConfirm}
          disabled={!canConfirm}
          className="btn-primary flex-1"
        >
          创建线路
        </button>
      </div>
    </div>
  );
}
