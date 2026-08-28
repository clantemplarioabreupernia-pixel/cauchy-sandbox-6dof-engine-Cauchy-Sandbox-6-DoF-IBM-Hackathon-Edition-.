import React from 'react';
import { ForceBrush, ForceType, CauchySandboxConfig } from '../types';
import {
  Sliders,
  Zap,
  Flame,
  RotateCw,
  Waves,
  Eraser,
  Sparkles,
  Grid,
  Box,
  Play,
  Pause,
  RotateCcw,
  FastForward,
} from 'lucide-react';

interface ControlPanelProps {
  config: CauchySandboxConfig;
  onChangeConfig: (updated: Partial<CauchySandboxConfig>) => void;
  forceBrush: ForceBrush;
  onChangeForceBrush: (updated: Partial<ForceBrush>) => void;
  onRunPreset: (presetId: string) => void;
  onResetPixels: () => void;
  onResizeGrid: (x: number, y: number, z: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStepOnce: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  config,
  onChangeConfig,
  forceBrush,
  onChangeForceBrush,
  onRunPreset,
  onResetPixels,
  onResizeGrid,
  isPlaying,
  onTogglePlay,
  onStepOnce,
}) => {
  const forceTools: { type: ForceType; label: string; icon: any; desc: string }[] = [
    { type: 'point', label: 'Point Load', icon: Zap, desc: 'Radial pressure impact' },
    { type: 'shear', label: 'Shear Strain', icon: Waves, desc: 'Transverse wave strain' },
    { type: 'vortex', label: '6-DoF Vortex', icon: RotateCw, desc: 'Rotational 6-DoF torque' },
    { type: 'ripple', label: 'Harmonic Pulse', icon: Flame, desc: 'Expanding ripple pressure' },
    { type: 'eraser', label: 'Thermal Rest', icon: Eraser, desc: 'Force rest equilibrium' },
  ];

  return (
    <div className="flex flex-col gap-4 bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-800 p-4 text-slate-200 shadow-xl overflow-y-auto max-h-full">
      {/* Simulation Master Playback Controls */}
      <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePlay}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs font-mono transition-colors shadow-lg ${
              isPlaying
                ? 'bg-amber-600 hover:bg-amber-500 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? 'PAUSE SIM' : 'START SIM'}</span>
          </button>

          <button
            onClick={onStepOnce}
            disabled={isPlaying}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300 border border-slate-800 transition-colors"
            title="Single Frame Step"
          >
            <FastForward className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={onResetPixels}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-mono text-rose-400 hover:text-rose-300 border border-slate-800 transition-colors"
          title="Reset All Stress Tensors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Grid</span>
        </button>
      </div>

      {/* Force Injection Tools (InyectarCargaFisica) */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-300 font-mono flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Tactical Force Injection Tools
        </label>
        <div className="grid grid-cols-2 gap-2">
          {forceTools.map((tool) => {
            const Icon = tool.icon;
            const isActive = forceBrush.type === tool.type;
            return (
              <button
                key={tool.type}
                onClick={() => onChangeForceBrush({ type: tool.type })}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-md shadow-cyan-950/50'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <div className="flex flex-col leading-none">
                  <span className="font-mono text-xs font-semibold">{tool.label}</span>
                  <span className="text-[10px] text-slate-500 mt-1">{tool.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Brush Sliders */}
      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col gap-3 font-mono text-xs">
        <div>
          <div className="flex justify-between text-slate-300 mb-1">
            <span>Force Magnitude:</span>
            <span className="text-amber-400 font-bold">{forceBrush.magnitude.toFixed(1)} Pa</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={20.0}
            step={0.5}
            value={forceBrush.magnitude}
            onChange={(e) => onChangeForceBrush({ magnitude: Number(e.target.value) })}
            className="w-full accent-amber-400"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-300 mb-1">
            <span>Force Radius:</span>
            <span className="text-cyan-400 font-bold">{forceBrush.radius.toFixed(1)} px</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={6.0}
            step={0.5}
            value={forceBrush.radius}
            onChange={(e) => onChangeForceBrush({ radius: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </div>
      </div>

      {/* Sovereign State Closed-Form Deterministic Damping Physics Controls */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-300 font-mono flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-emerald-400" /> Amortiguación Determinista de Orden Cerrado
        </label>
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col gap-3 font-mono text-xs">
          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Factor Disipación Analítica (λ):</span>
              <span className="text-emerald-400 font-bold">{config.coeficienteNemesis.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0.005}
              max={0.3}
              step={0.005}
              value={config.coeficienteNemesis}
              onChange={(e) => onChangeConfig({ coeficienteNemesis: Number(e.target.value) })}
              className="w-full accent-emerald-400"
            />
            <span className="text-[10px] text-slate-500 mt-0.5 block">Tasa analítica E(t) = E₀·exp(-λ·dt) sin jitter</span>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Umbral Reposo Exacto (ε):</span>
              <span className="text-cyan-400 font-bold">{config.umbralRelajacion.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0.001}
              max={0.2}
              step={0.005}
              value={config.umbralRelajacion}
              onChange={(e) => onChangeConfig({ umbralRelajacion: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
            <span className="text-[10px] text-slate-500 mt-0.5 block">Suelo térmico para reposo determinista (cero deriva)</span>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Stress Propagation Rate:</span>
              <span className="text-purple-400 font-bold">{config.propagationRate.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.5}
              step={0.02}
              value={config.propagationRate}
              onChange={(e) => onChangeConfig({ propagationRate: Number(e.target.value) })}
              className="w-full accent-purple-400"
            />
          </div>
        </div>
      </div>

      {/* Z3 Formal Verification Controls */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-300 font-mono flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Z3 Formal Refractive Validator
          </span>
          <span className="text-[10px] text-slate-500">Cauchy Formal Axiom</span>
        </label>

        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col gap-3 font-mono text-xs">
          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Z3 Breakdown Limit (umbral_maximo):</span>
              <span className="text-cyan-400 font-bold">{config.umbralMaximoZ3.toFixed(4)}</span>
            </div>
            <input
              type="range"
              min={1.4800}
              max={1.6500}
              step={0.005}
              value={config.umbralMaximoZ3}
              onChange={(e) => onChangeConfig({ umbralMaximoZ3: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
            <span className="text-[10px] text-slate-500 mt-0.5 block">Aether crystal maximum refractive index n(λ)</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-800">
            <div className="flex flex-col">
              <span className="text-slate-300 font-semibold">Auto-Clamp Bit Safety</span>
              <span className="text-[10px] text-slate-500">Prevent Z3 UNSAT bit locking</span>
            </div>
            <button
              onClick={() => onChangeConfig({ autoClampZ3: !config.autoClampZ3 })}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border ${
                config.autoClampZ3
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              {config.autoClampZ3 ? 'CLAMP ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* Grid Presets */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-300 font-mono flex items-center gap-1.5">
          <Grid className="w-3.5 h-3.5 text-slate-400" /> Grid Lattice Dimensions
        </label>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <button
            onClick={() => onResizeGrid(8, 8, 1)}
            className={`p-2 rounded-lg border transition-colors ${
              config.gridSizeX === 8 && config.gridSizeZ === 1
                ? 'bg-slate-800 border-cyan-500 text-cyan-300 font-bold'
                : 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-400'
            }`}
          >
            8×8 Slab (64 px)
          </button>

          <button
            onClick={() => onResizeGrid(12, 12, 1)}
            className={`p-2 rounded-lg border transition-colors ${
              config.gridSizeX === 12 && config.gridSizeZ === 1
                ? 'bg-slate-800 border-cyan-500 text-cyan-300 font-bold'
                : 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-400'
            }`}
          >
            12×12 Slab (144 px)
          </button>

          <button
            onClick={() => onResizeGrid(16, 16, 1)}
            className={`p-2 rounded-lg border transition-colors ${
              config.gridSizeX === 16 && config.gridSizeZ === 1
                ? 'bg-slate-800 border-cyan-500 text-cyan-300 font-bold'
                : 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-400'
            }`}
          >
            16×16 Large (256 px)
          </button>

          <button
            onClick={() => onResizeGrid(6, 6, 6)}
            className={`p-2 rounded-lg border transition-colors ${
              config.gridSizeZ > 1
                ? 'bg-purple-950 border-purple-500 text-purple-300 font-bold'
                : 'bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-400'
            }`}
          >
            6×6×6 3D Voxel Box
          </button>
        </div>
      </div>

      {/* Experiment Scenarios */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-300 font-mono flex items-center gap-1.5">
          <Box className="w-3.5 h-3.5 text-amber-400" /> Scientific Presets & Experiments
        </label>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <button
            onClick={() => onRunPreset('heart')}
            className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-rose-400 text-left transition-colors flex flex-col gap-0.5"
          >
            <span className="font-bold flex items-center gap-1">💎 Corazones de Cristal</span>
            <span className="text-[10px] text-slate-500">Aether Crystal Heart Lattice</span>
          </button>
          <button
            onClick={() => onRunPreset('z3overload')}
            className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-rose-300 text-left transition-colors flex flex-col gap-0.5"
          >
            <span className="font-bold flex items-center gap-1">🛡️ Z3 Breakdown Test</span>
            <span className="text-[10px] text-slate-500">Triggers Z3 UNSAT Bit Block</span>
          </button>
          <button
            onClick={() => onRunPreset('impact')}
            className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-amber-400 text-left transition-colors flex flex-col gap-0.5"
          >
            <span className="font-bold">⚡ Drop Impact Test</span>
            <span className="text-[10px] text-slate-500">Radial Stress Impulse</span>
          </button>
          <button
            onClick={() => onRunPreset('vortex')}
            className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-purple-400 text-left transition-colors flex flex-col gap-0.5"
          >
            <span className="font-bold">🌀 6-DoF Vortex</span>
            <span className="text-[10px] text-slate-500">Torsional Elastic Strain</span>
          </button>
          <button
            onClick={() => onRunPreset('shear')}
            className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-cyan-400 text-left transition-colors flex flex-col gap-0.5"
          >
            <span className="font-bold">🌊 Shear Wave</span>
            <span className="text-[10px] text-slate-500">Transverse Continuum Wave</span>
          </button>
          <button
            onClick={() => onRunPreset('rest')}
            className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-emerald-400 text-left transition-colors flex flex-col gap-0.5"
          >
            <span className="font-bold">🌱 Zero-Jitter Rest</span>
            <span className="text-[10px] text-slate-500">Amortiguación analítica de orden cerrado</span>
          </button>
        </div>
      </div>
    </div>
  );
};
