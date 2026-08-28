import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CauchySandboxEngine } from '../engine/CauchySandboxEngine';
import { ForceBrush, ViewMode } from '../types';
import { Maximize2, RotateCcw, Eye, ShieldAlert, Sparkles, Gem } from 'lucide-react';

interface ThreeCanvasProps {
  engine: CauchySandboxEngine;
  selectedPixelId: number | null;
  onSelectPixel: (id: number | null) => void;
  forceBrush: ForceBrush;
  wireframe: boolean;
  showVectors: boolean;
  viewMode: ViewMode;
}

// Color map generator function for Cauchy Stress Tensor
function getStressColor(tension: number, threshold: number): THREE.Color {
  if (tension <= threshold) {
    // Rest color - Deep sleek indigo slate
    return new THREE.Color(0x1e293b);
  }

  const normalized = Math.min(1.0, tension / 12.0);

  if (normalized < 0.25) {
    // Cyan to Emerald
    const t = normalized / 0.25;
    return new THREE.Color().setHSL(0.5 - t * 0.15, 0.9, 0.45);
  } else if (normalized < 0.6) {
    // Emerald to Amber Yellow
    const t = (normalized - 0.25) / 0.35;
    return new THREE.Color().setHSL(0.35 - t * 0.2, 0.95, 0.5);
  } else {
    // Amber to Fiery Magenta Red
    const t = (normalized - 0.6) / 0.4;
    return new THREE.Color().setHSL(0.15 - t * 0.2, 1.0, 0.55);
  }
}

// Custom Cauchy GLSL Shaders for Aether Crystal Mode
const vertexShaderGLSL = `
  varying vec3 vNormal;
  varying vec3 vEye;
  varying vec3 vWorldPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vEye = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShaderGLSL = `
  precision highp float;

  uniform float u_impact_tension;
  uniform float u_time;
  uniform vec3 u_stress_color;
  uniform float u_z3_sat;

  varying vec3 vNormal;
  varying vec3 vEye;
  varying vec3 vWorldPosition;

  void main() {
    // Constantes de Cauchy para el Cristal Aether
    float A = 1.471881;
    float B = 0.0210;
    
    // Dynamic refractive index based on Cauchy physical tension
    float n_plasma = A + (u_impact_tension * 0.15);
    
    vec3 norm = normalize(vNormal);
    vec3 eye = normalize(vEye);
    
    // Chromatic dispersion vectors (RGB Shift)
    vec3 refr_r = refract(-eye, norm, 1.0 / (n_plasma + B));
    vec3 refr_g = refract(-eye, norm, 1.0 / n_plasma);
    vec3 refr_b = refract(-eye, norm, 1.0 / (n_plasma - B));
    
    // Procedural pseudo-environmental spectrum
    float r = sin(refr_r.x * 4.0 + u_time * 0.8) * 0.5 + 0.5;
    float g = cos(refr_g.y * 4.0 + u_time * 1.1) * 0.5 + 0.5;
    float b = sin(refr_b.z * 4.0 + u_time * 0.9) * 0.5 + 0.5;
    
    // Glassmorphism Fresnel reflection & rim glow
    float fresnel = pow(1.0 - max(0.0, dot(eye, norm)), 3.0);
    
    // Color composition
    vec3 baseGlass = mix(vec3(0.06, 0.14, 0.28), u_stress_color, clamp(u_impact_tension / 8.0, 0.0, 1.0));
    vec3 spectralLight = vec3(r * 0.45, g * 0.35, b * 0.65) * (1.0 + u_impact_tension * 0.3);
    vec3 rimGlow = vec3(0.25, 0.75, 1.0) * fresnel * 0.9;
    
    vec3 finalColor = (baseGlass + spectralLight + rimGlow) * (1.0 + u_impact_tension * 0.35);
    
    // Z3 UNSAT Crimson Warning Aura
    if (u_z3_sat < 0.5) {
      finalColor = mix(finalColor, vec3(1.0, 0.15, 0.25), 0.55 + 0.35 * sin(u_time * 8.0));
    }
    
    gl_FragColor = vec4(finalColor, 0.92);
  }
`;

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  engine,
  selectedPixelId,
  onSelectPixel,
  forceBrush,
  wireframe,
  showVectors,
  viewMode,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshesRef = useRef<THREE.Mesh[]>([]);
  const vectorArrowsRef = useRef<THREE.ArrowHelper[]>([]);
  const surfaceMeshRef = useRef<THREE.Mesh | null>(null);

  // Mouse Orbit / Interaction state
  const isMouseDownRef = useRef(false);
  const isRightMouseDownRef = useRef(false);
  const mousePosRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: Math.PI / 4, phi: Math.PI / 3, distance: 22 });

  const [activeRaycastPixel, setActiveRaycastPixel] = useState<number | null>(null);

  // Initialize Three.js Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060913);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;
    updateCameraPosition();

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.4);
    dirLight1.position.set(12, 22, 16);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf43f5e, 0.9);
    dirLight2.position.set(-16, -12, -12);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xa855f7, 2.0, 35);
    pointLight.position.set(0, 6, 6);
    scene.add(pointLight);

    // Subtle Grid Floor Helper
    const gridHelper = new THREE.GridHelper(32, 32, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -6;
    scene.add(gridHelper);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // Handle Resize
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  function updateCameraPosition() {
    if (!cameraRef.current) return;
    const { theta, phi, distance } = cameraAngleRef.current;
    const x = distance * Math.sin(phi) * Math.sin(theta);
    const y = distance * Math.cos(phi);
    const z = distance * Math.sin(phi) * Math.cos(theta);
    cameraRef.current.position.set(x, y, z);
    cameraRef.current.lookAt(0, 0, 0);
  }

  // Rebuild / Synchronize Mesh Objects with Engine Pixels
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Clear previous meshes
    meshesRef.current.forEach((m) => {
      scene.remove(m);
      if (m.geometry) m.geometry.dispose();
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else if (m.material) {
        m.material.dispose();
      }
    });
    vectorArrowsRef.current.forEach((a) => scene.remove(a));
    if (surfaceMeshRef.current) {
      scene.remove(surfaceMeshRef.current);
      surfaceMeshRef.current.geometry.dispose();
      if (surfaceMeshRef.current.material instanceof THREE.Material) {
        surfaceMeshRef.current.material.dispose();
      }
    }
    meshesRef.current = [];
    vectorArrowsRef.current = [];
    surfaceMeshRef.current = null;

    const pixels = engine.pixels;
    const geomBox = new THREE.BoxGeometry(0.85, 0.85, 0.85);
    const geomSphere = new THREE.SphereGeometry(0.48, 16, 16);
    const geomCrystal = new THREE.OctahedronGeometry(0.55, 0);

    pixels.forEach((p) => {
      let geom: THREE.BufferGeometry = geomBox;
      if (viewMode === 'spheres') geom = geomSphere;
      else if (viewMode === 'crystal') geom = geomCrystal;

      let mat: THREE.Material;

      if (viewMode === 'crystal') {
        // Custom GLSL Shader Material for Cauchy Aether Glassmorphism & Chromatic Dispersion
        mat = new THREE.ShaderMaterial({
          vertexShader: vertexShaderGLSL,
          fragmentShader: fragmentShaderGLSL,
          wireframe: wireframe,
          transparent: true,
          uniforms: {
            u_impact_tension: { value: p.tensorTension },
            u_time: { value: 0 },
            u_stress_color: { value: getStressColor(p.tensorTension, engine.config.umbralRelajacion) },
            u_z3_sat: { value: engine.metrics.z3SatStatus ? 1.0 : 0.0 },
          },
        });
      } else {
        mat = new THREE.MeshStandardMaterial({
          color: getStressColor(p.tensorTension, engine.config.umbralRelajacion),
          roughness: 0.25,
          metalness: 0.35,
          wireframe: wireframe,
          emissive: getStressColor(p.tensorTension, engine.config.umbralRelajacion),
          emissiveIntensity: p.tensorTension > engine.config.umbralRelajacion ? 0.35 : 0.05,
        });
      }

      const mesh = new THREE.Mesh(geom, mat);
      mesh.userData = { id: p.id };
      mesh.position.set(p.posX, p.posZ, p.posY);
      scene.add(mesh);
      meshesRef.current.push(mesh);

      // Add 6-DoF Arrow Helpers for Tensor Direction
      if (showVectors) {
        const arrow = new THREE.ArrowHelper(
          new THREE.Vector3(0, 1, 0),
          mesh.position,
          0.8,
          0x38bdf8
        );
        scene.add(arrow);
        vectorArrowsRef.current.push(arrow);
      }
    });

    // Optional Surface Deformable Mesh when viewMode === 'mesh'
    if (viewMode === 'mesh' && engine.config.gridSizeZ === 1) {
      const sx = engine.config.gridSizeX;
      const sy = engine.config.gridSizeY;
      const surfGeom = new THREE.PlaneGeometry(sx, sy, sx - 1, sy - 1);
      surfGeom.rotateX(-Math.PI / 2);

      const surfMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        wireframe: wireframe,
        side: THREE.DoubleSide,
        roughness: 0.3,
        metalness: 0.4,
      });

      const surfMesh = new THREE.Mesh(surfGeom, surfMat);
      scene.add(surfMesh);
      surfaceMeshRef.current = surfMesh;
    }
  }, [engine.pixels.length, viewMode, wireframe, showVectors]);

  // Main Render & Animation Sync Loop
  useEffect(() => {
    let animId: number;
    let clock = new THREE.Clock();

    const renderLoop = () => {
      const scene = sceneRef.current;
      const renderer = rendererRef.current;
      const camera = cameraRef.current;
      const time = clock.getElapsedTime();

      if (scene && renderer && camera) {
        // Update pixel positions, rotations, colors
        const pixels = engine.pixels;
        const meshes = meshesRef.current;
        const arrows = vectorArrowsRef.current;

        for (let i = 0; i < pixels.length && i < meshes.length; i++) {
          const p = pixels[i];
          const mesh = meshes[i];

          // 6 DoF Position Update
          mesh.position.set(p.posX, p.posZ, p.posY);

          // 6 DoF Rotation Update (RotX, RotY, RotZ)
          mesh.rotation.set(p.rotX, p.rotZ, p.rotY);

          // Scale deformation based on Cauchy Stress Tensor
          const stretch = 1 + p.tensorTension * 0.04;
          mesh.scale.set(stretch, stretch, stretch);

          // Dynamic Material Color / Shader Uniforms Update
          if (viewMode === 'crystal' && mesh.material instanceof THREE.ShaderMaterial) {
            mesh.material.uniforms.u_impact_tension.value = p.tensorTension;
            mesh.material.uniforms.u_time.value = time;
            mesh.material.uniforms.u_stress_color.value = getStressColor(p.tensorTension, engine.config.umbralRelajacion);
            mesh.material.uniforms.u_z3_sat.value = (1.471881 + p.tensorTension * 0.15) <= engine.config.umbralMaximoZ3 ? 1.0 : 0.0;
          } else if (mesh.material instanceof THREE.MeshStandardMaterial) {
            const color = getStressColor(p.tensorTension, engine.config.umbralRelajacion);
            mesh.material.color.copy(color);
            mesh.material.emissive.copy(color);

            if (selectedPixelId === p.id) {
              mesh.material.emissive.setHex(0x38bdf8);
              mesh.material.emissiveIntensity = 0.85;
            } else if (p.tensorTension > engine.config.umbralRelajacion) {
              mesh.material.emissiveIntensity = 0.4 + Math.min(0.6, p.tensorTension * 0.1);
            } else {
              mesh.material.emissiveIntensity = 0.05;
            }
          }

          // Update vector arrows
          if (showVectors && arrows[i]) {
            const arrow = arrows[i];
            arrow.position.copy(mesh.position);
            const dir = new THREE.Vector3(
              Math.sin(p.rotY),
              Math.cos(p.rotX) * Math.sin(p.rotZ) + p.tensorTension * 0.1,
              Math.cos(p.rotY)
            ).normalize();
            arrow.setDirection(dir);
            arrow.setLength(0.6 + p.tensorTension * 0.1, 0.2, 0.1);
          }
        }

        // Update deformable plane mesh if active
        if (surfaceMeshRef.current && engine.config.gridSizeZ === 1) {
          const geom = surfaceMeshRef.current.geometry as THREE.PlaneGeometry;
          const posAttr = geom.attributes.position;
          for (let i = 0; i < pixels.length && i < posAttr.count; i++) {
            const p = pixels[i];
            posAttr.setY(i, p.posZ);
          }
          posAttr.needsUpdate = true;
          geom.computeVertexNormals();
        }

        renderer.render(scene, camera);
      }

      animId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => cancelAnimationFrame(animId);
  }, [engine, selectedPixelId, wireframe, showVectors, viewMode]);

  // Handle Raycasting & User Interaction
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2) {
      isRightMouseDownRef.current = true;
    } else {
      isMouseDownRef.current = true;
    }
    mousePosRef.current = { x: e.clientX, y: e.clientY };

    // Perform Raycast for physical touch / force injection
    triggerRaycastForce(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const dx = e.clientX - mousePosRef.current.x;
    const dy = e.clientY - mousePosRef.current.y;
    mousePosRef.current = { x: e.clientX, y: e.clientY };

    // Orbit Camera on Right Mouse or Alt+Left Drag
    if (isRightMouseDownRef.current || (isMouseDownRef.current && e.altKey)) {
      cameraAngleRef.current.theta -= dx * 0.008;
      cameraAngleRef.current.phi = Math.max(
        0.1,
        Math.min(Math.PI / 2 - 0.05, cameraAngleRef.current.phi - dy * 0.008)
      );
      updateCameraPosition();
      return;
    }

    // Drag Force Injection on Left Mouse
    if (isMouseDownRef.current) {
      triggerRaycastForce(e);
    }
  };

  const handlePointerUp = () => {
    isMouseDownRef.current = false;
    isRightMouseDownRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    cameraAngleRef.current.distance = Math.max(
      8,
      Math.min(60, cameraAngleRef.current.distance + e.deltaY * 0.03)
    );
    updateCameraPosition();
  };

  function triggerRaycastForce(e: React.PointerEvent<HTMLDivElement>) {
    const container = mountRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return;

    const rect = container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(meshesRef.current);

    if (intersects.length > 0) {
      const hitObj = intersects[0].object;
      const pixelId = hitObj.userData.id;
      setActiveRaycastPixel(pixelId);
      onSelectPixel(pixelId);

      const hitPixel = engine.getPixelById(pixelId);
      if (hitPixel) {
        if (forceBrush.type === 'point') {
          engine.inyectarCargaPoint(
            hitPixel.restX,
            hitPixel.restY,
            hitPixel.restZ,
            forceBrush.magnitude,
            forceBrush.radius,
            forceBrush.rotationalTorque
          );
        } else if (forceBrush.type === 'vortex') {
          engine.inyectarCargaPoint(
            hitPixel.restX,
            hitPixel.restY,
            hitPixel.restZ,
            forceBrush.magnitude * 1.5,
            forceBrush.radius * 1.2,
            1.8
          );
        } else if (forceBrush.type === 'shear') {
          engine.inyectarShearWave('X', forceBrush.magnitude);
        } else if (forceBrush.type === 'ripple') {
          engine.inyectarCargaPoint(
            hitPixel.restX,
            hitPixel.restY,
            hitPixel.restZ,
            forceBrush.magnitude * 2,
            forceBrush.radius * 2,
            0.5
          );
        } else if (forceBrush.type === 'eraser') {
          hitPixel.tensorTension = 0;
          hitPixel.rotX = 0;
        }
      }
    } else {
      setActiveRaycastPixel(null);
    }
  }

  const resetCamera = () => {
    cameraAngleRef.current = { theta: Math.PI / 4, phi: Math.PI / 3, distance: 22 };
    updateCameraPosition();
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-slate-950 rounded-xl border border-slate-800 shadow-2xl">
      {/* Three.js Mounting Canvas */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-crosshair touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        onWheel={handleWheel}
      />

      {/* Floating Viewport Controls */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-xs text-slate-300 shadow-lg">
        {viewMode === 'crystal' ? (
          <Gem className="w-4 h-4 text-cyan-400 animate-pulse" />
        ) : (
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
        )}
        <span className="font-semibold tracking-wide text-slate-200">
          {viewMode === 'crystal' ? 'Cauchy Aether Dispersion (GLSL ES 3.0)' : 'Cauchy 6-DoF 3D Viewport'}
        </span>
        <span className="text-slate-500">|</span>
        <span className="text-slate-400">Drag: Inject Force</span>
        <span className="text-slate-500">|</span>
        <span className="text-slate-400">Right-Drag: Orbit</span>
      </div>

      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <button
          onClick={resetCamera}
          className="p-2 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white backdrop-blur-md rounded-lg border border-slate-800 transition-colors shadow-lg"
          title="Reset Camera View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Target Pixel Info Overlay */}
      {selectedPixelId !== null && (
        <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md p-3.5 rounded-xl border border-cyan-500/40 text-xs text-slate-300 shadow-xl max-w-xs font-mono">
          <div className="flex items-center justify-between font-semibold text-cyan-400 mb-1.5 border-b border-slate-800 pb-1">
            <span>PIXEL #{selectedPixelId}</span>
            <span className="text-emerald-400 text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-800">
              6-DoF Active
            </span>
          </div>
          {(() => {
            const p = engine.getPixelById(selectedPixelId);
            if (!p) return null;
            const nLambda = 1.471881 + p.tensorTension * 0.15;
            const isSat = nLambda <= engine.config.umbralMaximoZ3;

            return (
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Tension:</span>
                  <span className="text-amber-400 font-bold">{p.tensorTension.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Refractive n(λ):</span>
                  <span className="text-cyan-300 font-bold">{nLambda.toFixed(4)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Z3 Logic State:</span>
                  <span className={isSat ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                    {isSat ? "SAT" : "UNSAT (Bit Blocked)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Spatial Coord:</span>
                  <span className="text-slate-200">({p.posX.toFixed(1)}, {p.posY.toFixed(1)}, {p.posZ.toFixed(1)})</span>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Heatmap Legend */}
      <div className="absolute bottom-4 right-4 z-10 bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-800 text-[11px] text-slate-300 flex items-center gap-2 shadow-lg font-mono">
        <span className="text-slate-400">Tension:</span>
        <div className="h-2.5 w-24 rounded bg-gradient-to-r from-slate-800 via-emerald-500 via-amber-400 to-rose-500" />
        <span className="text-slate-400">Rest → Peak</span>
      </div>
    </div>
  );
};

