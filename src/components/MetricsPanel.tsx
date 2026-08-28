import React from 'react';
import { SimulationMetrics } from '../types';
import { Activity, Zap, Flame, ShieldAlert, ShieldCheck, Gauge, Radio, Cpu } from 'lucide-react';

interface MetricsPanelProps {
  metrics: SimulationMetrics;
  coeficienteNemesis: number;
  umbralRelajacion: number;
  umbralMaximoZ3?: number;
}

export const MetricsPanel: React.FC<MetricsPanelProps> = ({
  metrics,
  coeficienteNemesis,
  umbralRelajacion,
  umbralMaximoZ3 = 1.5237,
}) => {
  const history = metrics.energyHistory;
  const maxTension = Math.max(10, ...history.map((h) => h.totalTension));

  // Build SVG path points for total tension history
  const chartWidth = 320;
  const chartHeight = 90;
  const points = history
    .map((item, idx) => {
      const x = (idx / Math.max(1, history.length - 1)) * chartWidth;
      const y = chartHeight - (item.totalTension / maxTension) * (chartHeight - 12);
      return `${x},${y}`;
    })
    .join(' ');

  const areaPoints = history.length > 0
    ? `0,${chartHeight} ${points} ${chartWidth},${chartHeight}`
    : `0,${chartHeight} ${chartWidth},${chartHeight}`;

  const isSat = metrics.z3SatStatus;
  const nLambda = metrics.peakNLambda;
  const nLambdaPct = Math.min(100, Math.max(0, ((nLambda - 1.471881) / (umbralMaximoZ3 - 1.471881)) * 100));

  return (
    <div className="flex flex-col gap-4 bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-800 p-4 text-slate-200 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          <h3 className="font-semibold text-sm text-slate-100 font-mono">Sovereign State Metrics</h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs bg-emerald-950/80 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-800/60 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Amortiguación Determinista Activa</span>
        </div>
      </div>

      {/* Z3 Formal Verification Alert Banner */}
      <div
        className={`p-3.5 rounded-xl border font-mono text-xs flex flex-col gap-2 transition-all ${
          isSat
            ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
            : 'bg-rose-950/80 border-rose-500 text-rose-200 shadow-lg shadow-rose-950/80 animate-pulse'
        }`}
      >
        <div className="flex items-center justify-between font-bold text-sm">
          <div className="flex items-center gap-2">
            {isSat ? <ShieldCheck className="w-5 h-5 text-emerald-400" /> : <ShieldAlert className="w-5 h-5 text-rose-400" />}
            <span>Z3 Formal Integrity (Cauchy Aether Crystal)</span>
          </div>
          <span className={`px-2 py-0.5 rounded text-[11px] ${isSat ? 'bg-emerald-900 text-emerald-200' : 'bg-rose-900 text-rose-100'}`}>
            {isSat ? 'Z3 SAT' : 'Z3 UNSAT'}
          </span>
        </div>

        <div className="flex justify-between items-center text-[11px] border-t border-slate-800/80 pt-2">
          <span>Refractive Index n(λ) = 1.471881 + (tension × 0.15)</span>
          <span className="font-bold font-mono text-cyan-300">{nLambda.toFixed(4)}</span>
        </div>

        {/* Refractive Index Progress Bar */}
        <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800 flex">
          <div
            className={`h-full transition-all duration-300 ${
              isSat ? 'bg-gradient-to-r from-emerald-500 to-cyan-400' : 'bg-gradient-to-r from-amber-500 to-rose-600'
            }`}
            style={{ width: `${nLambdaPct}%` }}
          />
        </div>

        {!isSat && (
          <div className="text-[11px] text-rose-300 font-bold mt-0.5">
            [AVISO] Inviabilidad física detectada. Bloqueando bit ({metrics.blockedBitsCount} pixels blocked).
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 font-mono">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Cauchy Tension</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-400">
            {metrics.totalTension.toFixed(2)} <span className="text-xs font-normal text-slate-500">Pa</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Peak: {metrics.peakTension.toFixed(2)} Pa</div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 font-mono">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Active Pixels (Fluid)</span>
            <Flame className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-bold text-rose-400">
            {metrics.activePixelsCount}{' '}
            <span className="text-xs font-normal text-slate-500">
              / {metrics.activePixelsCount + metrics.restingPixelsCount}
            </span>
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5">
            Resting: {metrics.restingPixelsCount} pixels
          </div>
        </div>
      </div>

      {/* Real-time Energy Dissipation SVG Chart */}
      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-300 font-semibold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-cyan-400" /> Exponential Dissipation Curve
          </span>
          <span className="text-slate-500 text-[10px]">Coef: η={coeficienteNemesis}</span>
        </div>

        <div className="relative w-full h-[95px] bg-slate-900/50 rounded-lg overflow-hidden border border-slate-800/80 p-1">
          <svg className="w-full h-full" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id="tensionGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1="0" y1="22" x2={chartWidth} y2="22" stroke="#1e293b" strokeDasharray="3,3" />
            <line x1="0" y1="45" x2={chartWidth} y2="45" stroke="#1e293b" strokeDasharray="3,3" />
            <line x1="0" y1="67" x2={chartWidth} y2="67" stroke="#1e293b" strokeDasharray="3,3" />

            {/* Area */}
            {history.length > 1 && (
              <polygon points={areaPoints} fill="url(#tensionGrad)" />
            )}

            {/* Path line */}
            {history.length > 1 && (
              <polyline points={points} fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>

          {history.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-600 font-mono">
              Waiting for stress force injection...
            </div>
          )}
        </div>
      </div>

      {/* Status Indicators & Sovereign Telemetry */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">Tick Latency:</span>
          <span className="text-cyan-400 font-bold">{metrics.tickLatencyMs.toFixed(2)} ms</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">Sim Engine:</span>
          <span className="text-emerald-400 font-bold">{metrics.fps} FPS</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">Mesh Resolution:</span>
          <span className="text-amber-400 font-bold">{metrics.meshTriangleCount.toLocaleString()} Tris</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
          <span className="text-slate-400">VRAM Efficiency:</span>
          <span className="text-cyan-300 font-bold">-{metrics.vramSavingsPct}% VRAM</span>
        </div>
      </div>

      {/* Sovereign Verification Badge */}
      <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-mono">
        <div className="flex flex-col">
          <span className="text-slate-300 font-bold flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" /> Sello de Resonancia Soberano
          </span>
          <span className="text-[10px] text-slate-500">Zero-Trust Local Verification (No External API Keys)</span>
        </div>
        <div className="bg-slate-900 border border-cyan-500/40 text-cyan-300 px-2.5 py-1 rounded-lg font-bold shadow-sm shadow-cyan-950">
          [{metrics.sovereignSeal}]
        </div>
      </div>
    </div>
  );
};
