import { useEffect, useRef, useState, useCallback } from 'react';
import { Colony } from './simulation/Colony.js';
import { Renderer } from './simulation/Renderer.js';
import { CONFIG } from './simulation/constants.js';
import StatsPanel from './components/StatsPanel.jsx';

const CANVAS_W = 780;
const CANVAS_H = 560;

export default function App() {
  const canvasRef = useRef(null);
  const colonyRef = useRef(null);
  const rendererRef = useRef(null);
  const rafRef = useRef(null);
  const pausedRef = useRef(false);
  const paramsRef = useRef({ antCount: 150, evapRate: CONFIG.EVAPORATION, speed: CONFIG.ANT_SPEED });
  const pheromoneLayerRef = useRef('both');
  const clickAnim = useRef(null);

  const [stats, setStats] = useState({ total: 150, carrying: 0, searching: 150, totalFood: 0, foodSources: 5, generation: 1, evapRate: CONFIG.EVAPORATION, avgDist: 0, history: [] });
  const [paused, setPaused] = useState(false);
  const [params, setParams] = useState({ antCount: 150, evapRate: CONFIG.EVAPORATION, speed: CONFIG.ANT_SPEED });
  const [pheromoneLayer, setPheromoneLayer] = useState('both');

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    colonyRef.current = new Colony(CANVAS_W, CANVAS_H);
    rendererRef.current = new Renderer(canvas);

    let frame = 0;

    const loop = () => {
      if (!pausedRef.current) {
        const colony = colonyRef.current;
        const p = paramsRef.current;
        CONFIG.ANT_SPEED = p.speed;
        colony.step({ antCount: p.antCount, evapRate: p.evapRate });

        const renderer = rendererRef.current;
        renderer.clear();
        renderer.drawPheromones(colony.grid, pheromoneLayerRef.current);
        renderer.drawFoods(colony.foods);
        renderer.drawNest(colony.nestX, colony.nestY);
        renderer.drawAnts(colony.ants);

        if (clickAnim.current) {
          const ca = clickAnim.current;
          ca.opacity -= 0.04;
          renderer.drawClickHint(ca.x, ca.y, ca.opacity);
          if (ca.opacity <= 0) clickAnim.current = null;
        }

        if (frame % 20 === 0) setStats({ ...colony.getStats() });
        frame++;
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleCanvasClick = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    colonyRef.current.addFood(x, y);
    clickAnim.current = { x, y, opacity: 1 };
  }, []);

  const handleParamChange = useCallback((key, val) => {
    paramsRef.current = { ...paramsRef.current, [key]: val };
    setParams(p => ({ ...p, [key]: val }));
  }, []);

  const handleTogglePause = useCallback(() => {
    pausedRef.current = !pausedRef.current;
    setPaused(p => !p);
  }, []);

  const handleReset = useCallback(() => {
    colonyRef.current.reset();
    setStats({ total: paramsRef.current.antCount, carrying: 0, searching: paramsRef.current.antCount, totalFood: 0, foodSources: 5, generation: 1, evapRate: CONFIG.EVAPORATION, avgDist: 0, history: [] });
  }, []);

  const handleToggleLayer = useCallback((layer) => {
    pheromoneLayerRef.current = layer;
    setPheromoneLayer(layer);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#010409',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'monospace',
      padding: 20,
    }}>
      <div style={{
        width: CANVAS_W + 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: '#e6edf3', letterSpacing: '0.05em' }}>
            ant colony — ACO simulation
          </span>
          <span style={{
            fontSize: 10, padding: '2px 8px', borderRadius: 20,
            background: paused ? '#21262d' : 'rgba(63,185,80,0.15)',
            color: paused ? '#8b949e' : '#3fb950',
            border: `0.5px solid ${paused ? '#30363d' : '#3fb950'}`,
          }}>
            {paused ? 'paused' : 'running'}
          </span>
        </div>
        <span style={{ fontSize: 10, color: '#484f58' }}>
          alpha={CONFIG.ALPHA} · beta={CONFIG.BETA} · Q={CONFIG.Q}
        </span>
      </div>

      <div style={{ display: 'flex', border: '0.5px solid #30363d', borderRadius: 10, overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          style={{ display: 'block', cursor: 'crosshair', maxWidth: '100%' }}
        />
        <StatsPanel
          stats={stats}
          params={params}
          onParamChange={handleParamChange}
          onReset={handleReset}
          onTogglePause={handleTogglePause}
          paused={paused}
          onToggleLayer={handleToggleLayer}
          pheromoneLayer={pheromoneLayer}
        />
      </div>

      <div style={{ marginTop: 8, fontSize: 10, color: '#484f58' }}>
        stigmergy · pheromone evaporation · elite path reinforcement · adaptive generation evolution
      </div>
    </div>
  );
}
