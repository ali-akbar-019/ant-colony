import { TrendingUp, Bug, Leaf, Zap, RotateCcw, Pause, Play } from 'lucide-react';

export default function StatsPanel({ stats, params, onParamChange, onReset, onTogglePause, paused, onToggleLayer, pheromoneLayer }) {
  return (
    <div style={{
      width: '200px',
      background: '#161b22',
      borderLeft: '0.5px solid #30363d',
      display: 'flex',
      flexDirection: 'column',
      gap: 0,
      overflowY: 'auto',
    }}>

      {/* Header */}
      <div style={{ padding: '12px 14px 10px', borderBottom: '0.5px solid #30363d' }}>
        <div style={{ fontSize: 11, color: '#8b949e', marginBottom: 6 }}>Colony status</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <StatCard label="Ants" value={stats.total} icon={<Bug size={11} />} color="#c9d1d9" />
          <StatCard label="Carrying" value={stats.carrying} icon={<Leaf size={11} />} color="#3fb950" />
          <StatCard label="Food" value={stats.totalFood} icon={<Leaf size={11} />} color="#EF9F27" />
          <StatCard label="Gen" value={stats.generation} icon={<TrendingUp size={11} />} color="#58a6ff" />
        </div>
      </div>

      {/* Generation chart */}
      <div style={{ padding: '10px 14px', borderBottom: '0.5px solid #30363d' }}>
        <div style={{ fontSize: 11, color: '#8b949e', marginBottom: 6 }}>Efficiency / gen</div>
        <MiniChart data={stats.history} />
      </div>

      {/* Sliders */}
      <div style={{ padding: '10px 14px', borderBottom: '0.5px solid #30363d', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 11, color: '#8b949e', marginBottom: 2 }}>Parameters</div>

        <Slider label="Ants" value={params.antCount} min={30} max={300} step={1}
          color="#c9d1d9" onChange={v => onParamChange('antCount', v)} />
        <Slider label="Evaporation" value={params.evapRate} min={0.002} max={0.06} step={0.001}
          color="#58a6ff" onChange={v => onParamChange('evapRate', v)} display={v => v.toFixed(3)} />
        <Slider label="Speed" value={params.speed} min={0.5} max={4} step={0.1}
          color="#EF9F27" onChange={v => onParamChange('speed', v)} display={v => v.toFixed(1)} />
      </div>

      {/* Pheromone layer toggle */}
      <div style={{ padding: '10px 14px', borderBottom: '0.5px solid #30363d' }}>
        <div style={{ fontSize: 11, color: '#8b949e', marginBottom: 6 }}>Pheromone layer</div>
        <div style={{ display: 'flex', gap: 4 }}>
          {['both', 'return', 'explore'].map(layer => (
            <button key={layer} onClick={() => onToggleLayer(layer)} style={{
              flex: 1, padding: '4px 0', fontSize: 10, border: '0.5px solid',
              borderColor: pheromoneLayer === layer ? '#58a6ff' : '#30363d',
              background: pheromoneLayer === layer ? 'rgba(88,166,255,0.12)' : 'transparent',
              color: pheromoneLayer === layer ? '#58a6ff' : '#8b949e',
              borderRadius: 6, cursor: 'pointer',
            }}>{layer}</button>
          ))}
        </div>
      </div>

      {/* Evolved params */}
      <div style={{ padding: '10px 14px', borderBottom: '0.5px solid #30363d' }}>
        <div style={{ fontSize: 11, color: '#8b949e', marginBottom: 6 }}>
          <Zap size={10} style={{ display: 'inline', marginRight: 4 }} />
          Evolved params
        </div>
        <div style={{ fontSize: 11, color: '#c9d1d9', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#8b949e' }}>evap rate</span>
            <span>{stats.evapRate}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#8b949e' }}>food sources</span>
            <span>{stats.foodSources}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#8b949e' }}>avg distance</span>
            <span>{stats.avgDist}</span>
          </div>
        </div>
      </div>

      {/* Hint */}
      <div style={{ padding: '8px 14px', borderBottom: '0.5px solid #30363d' }}>
        <div style={{ fontSize: 10, color: '#484f58', lineHeight: 1.5 }}>
          Click canvas to place food
        </div>
      </div>

      {/* Controls */}
      <div style={{ padding: '10px 14px', display: 'flex', gap: 6 }}>
        <button onClick={onTogglePause} style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
          padding: '7px 0', fontSize: 12, fontWeight: 500,
          background: paused ? 'rgba(63,185,80,0.15)' : 'rgba(239,159,39,0.12)',
          color: paused ? '#3fb950' : '#EF9F27',
          border: `0.5px solid ${paused ? '#3fb950' : '#EF9F27'}`,
          borderRadius: 8, cursor: 'pointer',
        }}>
          {paused ? <><Play size={12} /> Run</> : <><Pause size={12} /> Pause</>}
        </button>
        <button onClick={onReset} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '7px 10px', fontSize: 12,
          background: 'transparent', color: '#8b949e',
          border: '0.5px solid #30363d', borderRadius: 8, cursor: 'pointer',
        }}>
          <RotateCcw size={12} />
        </button>
      </div>

    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{
      background: '#0d1117', borderRadius: 6, padding: '6px 8px',
      border: '0.5px solid #21262d',
    }}>
      <div style={{ fontSize: 10, color: '#8b949e', display: 'flex', alignItems: 'center', gap: 3 }}>
        <span style={{ color }}>{icon}</span>{label}
      </div>
      <div style={{ fontSize: 16, fontWeight: 500, color, marginTop: 1 }}>{value}</div>
    </div>
  );
}

function Slider({ label, value, min, max, step, color, onChange, display }) {
  const pct = ((value - min) / (max - min)) * 100;
  const shown = display ? display(value) : value;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
        <span style={{ color: '#8b949e' }}>{label}</span>
        <span style={{ color, fontWeight: 500 }}>{shown}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', accentColor: color, height: 4 }} />
    </div>
  );
}

function MiniChart({ data }) {
  if (!data || data.length < 2) return (
    <div style={{ fontSize: 10, color: '#484f58' }}>Waiting for gen 2...</div>
  );
  const vals = data.map(d => d.avgFood);
  const max = Math.max(...vals, 0.1);
  const h = 40;
  const w = 172;

  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <polyline
        fill="none"
        stroke="#58a6ff"
        strokeWidth="1.5"
        points={vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - (v / max) * (h - 4)}`).join(' ')}
      />
      <circle
        cx={(vals.length - 1) / (vals.length - 1) * w}
        cy={h - (vals[vals.length - 1] / max) * (h - 4)}
        r="3" fill="#58a6ff"
      />
    </svg>
  );
}
