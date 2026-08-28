import React, { useState } from 'react';
import { CauchySandboxEngine } from '../engine/CauchySandboxEngine';
import { ForceBrush } from '../types';
import { Layers, Activity, Gauge, Compass } from 'lucide-react';

interface Slice2DHeatmapProps {
  engine: CauchySandboxEngine;
  selectedPixelId: number | null;
  onSelectPixel: (id: number | null) => void;
  forceBrush: ForceBrush;
}

export const Slice2DHeatmap: React.FC<Slice2DHeatmapProps> = ({
  engine,
  selectedPixelId,
  onSelectPixel,
  forceBrush,
}) => {
  const [sliceZ, setSliceZ] = useState(0);
  const [displayMode, setDisplayMode] = useState<'tension' | 'vectors' | 'state'>('tension');

  const { gridSizeX, gridSizeY, gridSizeZ, umbralRelajacion } = engine.config;

  const handleCellClick = (pId: number) => {
    onSelectPixel(pId);
    const p = engine.getPixelById(pId);
    if (!p) return;

    if (forceBrush.type === 'point') {
      engine.inyectarCargaFisica(pId, forceBrush.magnitude);
    } else if (forceBrush.type === 'vortex') {
      engine.inyectarCargaPoint(p.restX, p.restY, p.restZ, forceBrush.magnitude, forceBrush.radius, 1.5);
    } else if (forceBrush.type === 'shear') {
      engine.inyectarShearWave('X', forceBrush.magnitude);
    } else if (forceBrush.type === 'ripple') {
      engine.inyectarCargaPoint(p.restX, p.restY, p.restZ, forceBrush.magnitude * 2, forceBrush.radius * 1.5, 0);
    } else if (forceBrush.type === 'eraser') {
      p.tensorTension = 0;
      p.rotX = 0;
    }
  };

  const getHeatmapBg = (tension: number) => {
    if (tension <= umbralRelajacion) return 'bg-slate-900 text-slate-500 border-slate-800';
    if (tension < 1.0) return 'bg-cyan-950/80 text-cyan-300 border-cyan-800/50 shadow-cyan-950/50';
    if (tension < 3.0) return 'bg-teal-900/80 text-emerald-300 border-emerald-700/50 shadow-emerald-950/50';
    if (tension < 7.0) return 'bg-amber-950/90 text-amber-300 border-amber-600/50 shadow-amber-950/50 animate-pulse';
    return 'bg-rose-950 text-rose-300 border-rose-600 shadow-rose-950 animate-pulse';
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-800 p-4 text-slate-200 shadow-xl">
      {/* Header & Modes */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-sm text-slate-100 font-mono">2D Tensor Matrix & 6-DoF Map</h3>
        </div>

        <div className="flex items-center gap-2">
          {gridSizeZ > 1 && (
            <div className="flex items-center gap-2 text-xs bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              <span className="text-slate-400 font-mono">Slice Z:</span>
              <input
                type="range"
                min={0}
                max={gridSizeZ - 1}
                value={sliceZ}
                onChange={(e) => setSliceZ(Number(e.target.value))}
                className="w-20 accent-cyan-500"
              />
              <span className="font-mono text-cyan-400 font-bold">{sliceZ}</span>
            </div>
          )}

          <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setDisplayMode('tension')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                displayMode === 'tension' ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tension
            </button>
            <button
              onClick={() => setDisplayMode('vectors')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                displayMode === 'vectors' ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              6-DoF
            </button>
            <button
              onClick={() => setDisplayMode('state')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                displayMode === 'state' ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              State
            </button>
          </div>
        </div>
      </div>

      {/* Grid Container */}
      <div className="flex-1 flex items-center justify-center min-h-0 overflow-auto p-2">
        <div
          className="grid gap-1.5 p-2 bg-slate-950 rounded-xl border border-slate-800 shadow-inner"
          style={{
            gridTemplateColumns: `repeat(${gridSizeX}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: gridSizeY }).map((_, y) =>
            Array.from({ length: gridSizeX }).map((_, x) => {
              const pId = sliceZ * (gridSizeX * gridSizeY) + y * gridSizeX + x;
              const p = engine.getPixelById(pId);
              if (!p) return null;

              const isSelected = selectedPixelId === pId;
              const isStressed = p.tensorTension > umbralRelajacion;

              return (
                <button
                  key={pId}
                  onClick={() => handleCellClick(pId)}
                  className={`relative aspect-square min-w-[36px] min-h-[36px] p-1 rounded-lg border text-center font-mono text-[10px] transition-all flex flex-col items-center justify-center ${
                    isSelected
                      ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950 z-10 scale-105'
                      : ''
                  } ${getHeatmapBg(p.tensorTension)}`}
                  title={`ID: ${p.id} | TensorTension: ${p.tensorTension.toFixed(3)} | RotX: ${p.rotX.toFixed(2)}`}
                >
                  {displayMode === 'tension' && (
                    <>
                      <span className="text-[9px] opacity-60">#{p.id}</span>
                      <span className="font-bold text-[11px] leading-tight">
                        {p.tensorTension > 0 ? p.tensorTension.toFixed(1) : '0'}
                      </span>
                    </>
                  )}

                  {displayMode === 'vectors' && (
                    <div className="flex flex-col items-center justify-center">
                      <Compass
                        className="w-4 h-4 text-cyan-400 transition-transform duration-200"
                        style={{
                          transform: `rotate(${p.rotY * 45}deg) scale(${1 + Math.min(0.5, p.tensorTension * 0.1)})`,
                        }}
                      />
                      <span className="text-[8px] text-slate-400 mt-0.5 font-mono">
                        {p.rotX !== 0 ? `rX:${p.rotX.toFixed(1)}` : '0'}
                      </span>
                    </div>
                  )}

                  {displayMode === 'state' && (
                    <div className="flex flex-col items-center justify-center">
                      <span
                        className={`inline-block w-2.5 h-2.5 rounded-full ${
                          isStressed ? 'bg-rose-500 shadow-sm shadow-rose-500 animate-ping' : 'bg-slate-700'
                        }`}
                      />
                      <span className="text-[8px] mt-1 text-slate-400 font-mono">
                        {isStressed ? 'FLOW' : 'REST'}
                      </span>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>Active Grid: {gridSizeX}×{gridSizeY}×{gridSizeZ}</span>
        </div>
        <div>
          <span>Click pixel to trigger <code className="text-cyan-400 font-bold">InyectarCargaFisica</code></span>
        </div>
      </div>
    </div>
  );
};
