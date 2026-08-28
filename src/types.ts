export interface CauchyPixel {
  id: number;
  // Rest position in grid
  restX: number;
  restY: number;
  restZ: number;
  
  // 6 Degrees of Freedom (6 DoF) current spatial state
  posX: number;
  posY: number;
  posZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;

  // Cauchy Stress Tensor Vector Magnitude
  tensorTension: number;

  // Velocity for dynamic spring elasticity
  velX: number;
  velY: number;
  velZ: number;
  velRotX: number;
  velRotY: number;
  velRotZ: number;
}

export interface CauchySandboxConfig {
  gridSizeX: number;
  gridSizeY: number;
  gridSizeZ: number;
  coeficienteNemesis: number; // Exponential dissipation factor
  umbralRelajacion: number;   // Thermal relaxation threshold floor
  elasticity: number;         // Continuum mechanics coupling force between neighbors
  damping: number;            // Velocity friction damping
  propagationRate: number;    // Stress tensor transfer rate to adjacent pixels
  stressToDisplacement: number; // Factor mapping stress tensor to 6-DoF strain deformation
  umbralMaximoZ3: number;     // Z3 Formal Refractive Index breakdown limit (default: 1.5237)
  autoClampZ3: boolean;        // Automatically clamp physical load to maintain Z3 SAT integrity
  presetGeometry?: 'grid' | 'heart' | 'torus' | 'lattice';
}

export interface SimulationMetrics {
  totalTension: number;
  peakTension: number;
  activePixelsCount: number;
  restingPixelsCount: number;
  dissipationRatePerSec: number;
  stepCount: number;
  fps: number;
  tickLatencyMs: number;     // Engine tick latency in milliseconds (target: ~0.4ms)
  peakNLambda: number;       // Peak dynamic refractive index n(lambda) = 1.471881 + (tension * 0.15)
  z3SatStatus: boolean;      // Formal Verification state: true = SAT, false = UNSAT (Bit Blocked)
  blockedBitsCount: number;  // Number of pixels exceeding Z3 refractive integrity limit
  sovereignSeal: string;     // Resonance Seal: [7FEE26DBFF29]
  meshTriangleCount: number; // Active mesh resolution (10,000 triangles)
  vramSavingsPct: number;    // VRAM efficiency using Cauchy dispersion GLSL vs textures (80%)
  dracoRatio: string;        // Geometry compression metric (20GB -> 2GB)
  gasOptimization: string;   // On-chain execution payload reduction (500KB vs 5MB)
  energyHistory: {
    time: number;
    totalTension: number;
    activeCount: number;
    peakTension: number;
    peakNLambda: number;
    z3Sat: boolean;
  }[];
}

export type ForceType = 'point' | 'shear' | 'vortex' | 'ripple' | 'continuous' | 'eraser';

export type ViewMode = 'crystal' | 'boxes' | 'spheres' | 'mesh';

export interface ForceBrush {
  type: ForceType;
  magnitude: number;
  radius: number;
  rotationalTorque: number;
}

export interface ScenarioPreset {
  id: string;
  name: string;
  description: string;
  config: Partial<CauchySandboxConfig>;
  initialAction?: (engine: any) => void;
}
