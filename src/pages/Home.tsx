import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/useGameStore';
import { SimulationEngine } from '@/engine/SimulationEngine';
import TopBar from '@/components/layout/TopBar';
import { CityMap } from '@/components/map/CityMap';
import RightPanel from '@/components/layout/RightPanel';
import LogConsole from '@/components/layout/LogConsole';
import LineDrawTool from '@/components/tools/LineDrawTool';
import IncidentAlert from '@/components/dialogs/IncidentAlert';

export default function Home() {
  const navigate = useNavigate();
  const engineRef = useRef<SimulationEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!engineRef.current) {
      engineRef.current = new SimulationEngine(useGameStore.getState());
    }
    const engine = engineRef.current;
    lastTimeRef.current = performance.now();

    const loop = (now: number) => {
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      try {
        const latestState = useGameStore.getState();
        if (engineRef.current !== engine) {
          engineRef.current = new SimulationEngine(latestState);
        }
        const currentEngine = engineRef.current;
        const dailyTriggered = currentEngine.step(delta, latestState.game.speed);

        if (dailyTriggered) {
          navigate('/report');
        }
      } catch (e) {
        console.error('Simulation error:', e);
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [navigate]);

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-bg-primary font-sans text-text-primary">
      <TopBar />

      <div className="flex-1 flex min-h-0 relative">
        <div className="flex-1 relative min-w-0 overflow-hidden border-r border-border-metal">
          <CityMap />

          <LineDrawTool />

          <IncidentAlert />
        </div>

        <RightPanel />
      </div>

      <LogConsole />
    </div>
  );
}
