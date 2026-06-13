import { Terminal, ChevronDown, ChevronUp } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useState, useEffect, useRef } from 'react';
import type { LogType } from '@/types';
import { formatGameTime } from '@/utils/time';

function logBadge(type: LogType): string {
  switch (type) {
    case 'danger': return 'badge-danger';
    case 'warning': return 'badge-warning';
    case 'success': return 'badge-success';
    case 'info':
    default: return 'badge-info';
  }
}

function logLabel(type: LogType): string {
  switch (type) {
    case 'danger': return '危险';
    case 'warning': return '警告';
    case 'success': return '成功';
    case 'info':
    default: return '信息';
  }
}

export default function LogConsole() {
  const { logs } = useGameStore();
  const [collapsed, setCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const recentLogs = logs.slice(0, 80).reverse();

  useEffect(() => {
    if (!collapsed && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, collapsed]);

  return (
    <div className="shrink-0 flex flex-col">
      <div
        className="flex items-center gap-2 px-5 py-2.5 bg-bg-tertiary border-t border-border-metal cursor-pointer transition-colors hover:bg-bg-secondary"
        onClick={() => setCollapsed(!collapsed)}
      >
        <Terminal className="w-4 h-4 text-accent-teal" />
        <span className="text-sm font-medium text-text-primary">运营日志</span>
        <span className="badge-neutral">{logs.length}条</span>
        <div className="flex-1" />
        {collapsed ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
      </div>
      {!collapsed && (
        <div
          ref={scrollRef}
          className="h-[120px] overflow-auto px-5 py-2 space-y-1 bg-bg-primary/50"
        >
          {logs.length === 0 ? (
            <div className="text-text-muted py-6 text-center text-sm">暂无日志</div>
          ) : (
            recentLogs.map(log => (
              <div key={log.id} className="flex items-start gap-3 text-sm">
                <span className="text-text-muted shrink-0 font-mono pt-0.5">{formatGameTime(log.time)}</span>
                <span className={`${logBadge(log.type)} shrink-0`}>{logLabel(log.type)}</span>
                <span className="text-text-secondary whitespace-pre-wrap break-all flex-1">{log.message}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
