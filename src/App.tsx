/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useReducer } from 'react';
import { CauchySandboxEngine } from './engine/CauchySandboxEngine';
import { ForceBrush, CauchySandboxConfig, ViewMode } from './types';
import { Header } from './components/Header';
import { ThreeCanvas } from './components/ThreeCanvas';
import { Slice2DHeatmap } from './components/Slice2DHeatmap';
import { MetricsPanel } from './components/MetricsPanel';
import { GoCodeViewer } from './components/GoCodeViewer';
import { ControlPanel } from './components/ControlPanel';
import { HackathonDossier } from './components/HackathonDossier';

export default function App() {
  const engineRef = useRef<CauchySandboxEngine>(new CauchySandboxEngine());
  const [, forceUpdate] = useReducer((x) => x + 1, 0);

  const [activeTab, setActiveTab] = useState<'3d' | '2d' | 'metrics' | 'code' | 'dossier'>('3d');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [selectedPixelId, setSelectedPixelId] = useState<number | null>(null);

  const [wireframe, setWireframe] = useState<boolean>(false);
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<ViewMode>('crystal');

  const [forceBrush, setForceBrush] = useState<ForceBrush>({
    type: 'point',
    magnitude: 6.0,
    radius: 2.0,
    rotationalTorque: 0.8,
  });

  // Main Physics Simulation Loop & Initial Cauchy Wave Pulse
  useEffect(() => {
    // Inject initial impact wave so the user immediately sees the Cauchy refractive dispersion wave
    engineRef.current.inyectarCargaPoint(0, 0, 0, 9.5, 3.5, 0.6);

    let animId: number;

    const loop = () => {
      if (isPlaying) {
        engineRef.current.step();
        forceUpdate();
      }
      animId = requestAnimationFrame(loop);
    };

    loop();

    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  const handleConfigChange = (updated: Partial<CauchySandboxConfig>) => {
    Object.assign(engineRef.current.config, updated);
    forceUpdate();
  };

  const handleForceBrushChange = (updated: Partial<ForceBrush>) => {
    setForceBrush((prev) => ({ ...prev, ...updated }));
  };

  const handleResizeGrid = (x: number, y: number, z: number) => {
    engineRef.current.initPixels(x, y, z);
    setSelectedPixelId(null);
    forceUpdate();
  };

  const handleResetPixels = () => {
    engineRef.current.pixels.forEach((p) => {
      p.tensorTension = 0;
      p.rotX = 0;
      p.rotY = 0;
      p.rotZ = 0;
      p.velX = 0;
      p.velY = 0;
      p.velZ = 0;
    });
    engineRef.current.metrics.totalTension = 0;
    engineRef.current.metrics.peakTension = 0;
    engineRef.current.metrics.activePixelsCount = 0;
    engineRef.current.metrics.restingPixelsCount = engineRef.current.pixels.length;
    forceUpdate();
  };

  const handleRunPreset = (presetId: string) => {
    handleResetPixels();
    const engine = engineRef.current;
    const { gridSizeX, gridSizeY, gridSizeZ } = engine.config;

    if (presetId === 'heart') {
      engine.initPixels(gridSizeX, gridSizeY, gridSizeZ, 'heart');
      engine.inyectarCargaPoint(0, 0, 0, 8.0, 4.0, 0.5);
    } else if (presetId === 'z3overload') {
      engine.inyectarCargaPoint(0, 0, 0, 18.0, 5.0, 1.0);
    } else if (presetId === 'impact') {
      if (engine.config.presetGeometry === 'heart') {
        engine.initPixels(gridSizeX, gridSizeY, gridSizeZ, undefined);
      }
      engine.inyectarCargaPoint(0, 0, 0, 15.0, 3.5, 0.5);
    } else if (presetId === 'vortex') {
      engine.inyectarVortex(12.0, 4.0);
    } else if (presetId === 'shear') {
      engine.inyectarShearWave('X', 8.0, 2.0);
    } else if (presetId === 'rest') {
      handleResetPixels();
    }
    forceUpdate();
  };

  const handleStepOnce = () => {
    engineRef.current.step();
    forceUpdate();
  };

  const engine = engineRef.current;
  const selectedPixel = selectedPixelId !== null ? engine.getPixelById(selectedPixelId) || null : null;

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* App Header */}
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        wireframe={wireframe}
        onToggleWireframe={() => setWireframe(!wireframe)}
        showVectors={showVectors}
        onToggleVectors={() => setShowVectors(!showVectors)}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
      />

      {/* Main Content Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 min-h-0 overflow-hidden">
        {/* Left Viewport Area (8 cols) */}
        <div className="lg:col-span-8 flex flex-col h-full min-h-0">
          {activeTab === '3d' && (
            <ThreeCanvas
              engine={engine}
              selectedPixelId={selectedPixelId}
              onSelectPixel={setSelectedPixelId}
              forceBrush={forceBrush}
              wireframe={wireframe}
              showVectors={showVectors}
              viewMode={viewMode}
            />
          )}

          {activeTab === '2d' && (
            <Slice2DHeatmap
              engine={engine}
              selectedPixelId={selectedPixelId}
              onSelectPixel={setSelectedPixelId}
              forceBrush={forceBrush}
            />
          )}

          {activeTab === 'metrics' && (
            <div className="h-full overflow-y-auto">
              <MetricsPanel
                metrics={engine.metrics}
                coeficienteNemesis={engine.config.coeficienteNemesis}
                umbralRelajacion={engine.config.umbralRelajacion}
                umbralMaximoZ3={engine.config.umbralMaximoZ3}
              />
            </div>
          )}

          {activeTab === 'code' && (
            <GoCodeViewer
              selectedPixel={selectedPixel}
              coeficienteNemesis={engine.config.coeficienteNemesis}
              umbralRelajacion={engine.config.umbralRelajacion}
              umbralMaximoZ3={engine.config.umbralMaximoZ3}
            />
          )}

          {activeTab === 'dossier' && (
            <div className="h-full overflow-hidden rounded-xl border border-slate-800">
              <HackathonDossier metrics={engine.metrics} />
            </div>
          )}
        </div>

        {/* Right Sidebar Control Panel (4 cols) */}
        <div className="lg:col-span-4 flex flex-col h-full min-h-0">
          <ControlPanel
            config={engine.config}
            onChangeConfig={handleConfigChange}
            forceBrush={forceBrush}
            onChangeForceBrush={handleForceBrushChange}
            onRunPreset={handleRunPreset}
            onResetPixels={handleResetPixels}
            onResizeGrid={handleResizeGrid}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onStepOnce={handleStepOnce}
          />
        </div>
      </div>
    </div>
  );
}
