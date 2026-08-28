import React from 'react';
import {
  Box,
  Layers,
  Activity,
  Code2,
  Sparkles,
  Eye,
  Compass,
  Square,
  Circle,
  Gem,
  Award,
} from 'lucide-react';
import { ViewMode } from '../types';

interface HeaderProps {
  activeTab: '3d' | '2d' | 'metrics' | 'code' | 'dossier';
  onChangeTab: (tab: '3d' | '2d' | 'metrics' | 'code' | 'dossier') => void;
  wireframe: boolean;
  onToggleWireframe: () => void;
  showVectors: boolean;
  onToggleVectors: () => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onChangeTab,
  wireframe,
  onToggleWireframe,
  showVectors,
  onToggleVectors,
  viewMode,
  onChangeViewMode,
}) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/95 backdrop-blur-xl border-b border-slate-800/80 px-5 py-2.5 text-slate-100 shadow-2xl">
      {/* Brand & Package Title */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 rounded-xl shadow-lg shadow-cyan-500/25 border border-cyan-400/30">
          <Gem className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-sm tracking-tight text-white font-mono flex items-center gap-1.5">
              Cauchy Sandbox <span className="text-cyan-400">6-DoF</span>
            </h1>
            <span className="text-[10px] font-mono bg-cyan-950/90 text-cyan-300 px-2 py-0.5 rounded-md border border-cyan-700/60 font-semibold shadow-sm">
              IBM Hackathon
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Materia Digital Sólida • Tensor de Cauchy 6-DoF • Amortiguación Determinista Analítica
          </p>
        </div>
      </div>

      {/* Primary View Tabs */}
      <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 font-mono text-xs shadow-inner gap-0.5">
        <button
          onClick={() => onChangeTab('3d')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === '3d'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          <span>3D WebGL</span>
        </button>

        <button
          onClick={() => onChangeTab('2d')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === '2d'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>2D Matrix</span>
        </button>

        <button
          onClick={() => onChangeTab('metrics')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'metrics'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Metrics</span>
        </button>

        <button
          onClick={() => onChangeTab('code')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'code'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Go Code</span>
        </button>

        <button
          onClick={() => onChangeTab('dossier')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'dossier'
              ? 'bg-gradient-to-r from-amber-600 to-rose-600 text-white font-semibold shadow-md shadow-amber-900/40'
              : 'text-amber-400 hover:text-amber-300'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Dossier IBM</span>
        </button>
      </div>

      {/* Render Display Toggles */}
      <div className="flex items-center gap-2 text-xs font-mono">
        {activeTab === '3d' && (
          <>
            <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800">
              <button
                onClick={() => onChangeViewMode('crystal')}
                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                  viewMode === 'crystal'
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/60 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Aether Crystal Cauchy GLSL Refraction"
              >
                <Gem className="w-3 h-3 text-cyan-400" />
                <span>Crystal GLSL</span>
              </button>
              <button
                onClick={() => onChangeViewMode('boxes')}
                className={`p-1.5 rounded transition-colors ${
                  viewMode === 'boxes' ? 'bg-slate-800 text-cyan-400' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Voxel Boxes View"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onChangeViewMode('spheres')}
                className={`p-1.5 rounded transition-colors ${
                  viewMode === 'spheres' ? 'bg-slate-800 text-cyan-400' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Spheres View"
              >
                <Circle className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={onToggleWireframe}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors ${
                wireframe
                  ? 'bg-cyan-950 border-cyan-500 text-cyan-300 font-semibold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title="Toggle Wireframe"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Wireframe</span>
            </button>

            <button
              onClick={onToggleVectors}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors ${
                showVectors
                  ? 'bg-cyan-950 border-cyan-500 text-cyan-300 font-semibold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title="Toggle 6-DoF Rotation Arrows"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>6-DoF Vectors</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};

