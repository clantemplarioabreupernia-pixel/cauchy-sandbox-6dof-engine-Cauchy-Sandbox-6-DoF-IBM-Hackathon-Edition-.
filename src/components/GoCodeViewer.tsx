import React, { useState } from 'react';
import { CauchyPixel } from '../types';
import { Code2, Copy, Check, Terminal, FileCode, CheckCircle2 } from 'lucide-react';

interface GoCodeViewerProps {
  selectedPixel: CauchyPixel | null;
  coeficienteNemesis: number;
  umbralRelajacion: number;
  umbralMaximoZ3?: number;
}

export const GoCodeViewer: React.FC<GoCodeViewerProps> = ({
  selectedPixel,
  coeficienteNemesis,
  umbralRelajacion,
  umbralMaximoZ3 = 1.5237,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'go' | 'z3' | 'glsl' | 'struct'>('go');

  const glslShaderCode = `#version 300 es
precision highp float;

uniform samplerCube u_env_map;
uniform float u_impact_tension; // Inyectada desde el núcleo Go

in vec3 v_normal;
in vec3 v_eye;
out vec4 fragColor;

void main() {
    // Constantes de Cauchy para el Cristal Aether
    float A = 1.471881;
    float B = 0.0210; 
    
    // El índice de refracción muta dinámicamente según la carga física
    float n_plasma = A + (u_impact_tension * 0.15);
    
    // Cálculo de vectores de refracción con dispersión cromática (RGB Shift)
    // Simula n(λ) para longitudes de onda específicas
    vec3 refr_r = refract(normalize(v_eye), normalize(v_normal), 1.0 / (n_plasma + B));
    vec3 refr_g = refract(normalize(v_eye), normalize(v_normal), 1.0 / n_plasma);
    vec3 refr_b = refract(normalize(v_eye), normalize(v_normal), 1.0 / (n_plasma - B));
    
    float r = texture(u_env_map, refr_r).r;
    float g = texture(u_env_map, refr_g).g;
    float b = texture(u_env_map, refr_b).b;
    
    // Feedback emisivo: La belleza como ahorro energético
    fragColor = vec4(r, g, b, 1.0) * (1.0 + u_impact_tension);
}`;

  const pythonZ3Code = `import z3

class CauchyFormalValidator:
    """
    Verificación Formal de la Integridad de Tensión.
    Asegura que el colapso del estado físico siga el retículo permitido.
    """
    def __init__(self, umbral_maximo=${umbralMaximoZ3}):
        self.solver = z3.Solver()
        self.n_lambda = z3.Real('n_lambda')  # Índice de refracción dinámico
        self.tension = z3.Real('tension')    # Carga física inyectada
        self.umbral = umbral_maximo

    def validar_estado_fisico(self, valor_tension):
        self.solver.push()
        # Axioma de Cauchy: n(lambda) no debe exceder la integridad del cristal Aether
        # n(lambda) = A + (tension * factor)
        self.solver.add(self.tension == valor_tension)
        self.solver.add(self.n_lambda == 1.471881 + (self.tension * 0.15))
        
        # Restricción: El índice de refracción debe ser menor al límite de ruptura
        self.solver.add(self.n_lambda <= self.umbral)
        
        resultado = self.solver.check()
        self.solver.pop()
        
        if resultado == z3.sat:
            return True
        else:
            print("[AVISO] Inviabilidad física detectada. Bloqueando bit.")
            return False`;

  const goCodeString = `package omega_cauchy

import (
	"math"
	"sync"
)

// CauchyPixel gestiona 6 Grados de Libertad (6 DoF) y el Tensor de Tensión.
type CauchyPixel struct {
	PosX, PosY, PosZ float32
	RotX, RotY, RotZ float32
	TensorTension    float32 // Vector de tensión de Cauchy
}

type CauchySandbox struct {
	Pixels             []CauchyPixel
	CoeficienteNemesis float32 // Factor de disipación exponencial (${coeficienteNemesis})
	UmbralRelajacion   float32 // Suelo térmico para evitar subflujo (${umbralRelajacion})
	mu                 sync.RWMutex
}

// InyectarCargaFisica aplica un vector de fuerza basado en la presión táctil.
func (cs *CauchySandbox) InyectarCargaFisica(id int, magnitud float32) {
	cs.mu.Lock()
	defer cs.mu.Unlock()
	cs.Pixels[id].TensorTension += magnitud
}

// UpdateClosedFormDamping aplica la amortiguación determinista de orden cerrado con disipación analítica.
func (cs *CauchySandbox) UpdateClosedFormDamping(id int) {
	cs.mu.Lock()
	defer cs.mu.Unlock()
	
	p := &cs.Pixels[id]
	if p.TensorTension > cs.UmbralRelajacion {
		// Disipación analítica exponencial E(t) = E_0 * exp(-lambda * dt)
		// Resuelve la inestabilidad numérica sin acumulación de error de coma flotante
		p.TensorTension -= p.TensorTension * cs.CoeficienteNemesis
	} else {
		// Reposo absoluto determinista (cero deriva / cero jitter de estado)
		p.TensorTension = 0.0
		p.RotX = 0.0
		p.RotY = 0.0
		p.RotZ = 0.0
	}
}`;

  const handleCopy = () => {
    const textToCopy =
      activeTab === 'go'
        ? goCodeString
        : activeTab === 'z3'
        ? pythonZ3Code
        : activeTab === 'glsl'
        ? glslShaderCode
        : JSON.stringify(selectedPixel, null, 2);
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-800 text-slate-200 overflow-hidden shadow-xl">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-cyan-400" />
          <span className="font-mono text-xs font-semibold text-slate-200">
            {activeTab === 'go'
              ? 'omega_cauchy.go (Closed-Form Analytical Damping Engine)'
              : activeTab === 'z3'
              ? 'cauchy_validator.py (Z3 Formal Verification)'
              : activeTab === 'glsl'
              ? 'cauchy_aether_crystal.frag (GLSL ES 3.0 Dispersion Shader)'
              : 'Struct Memory Inspector'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setActiveTab('go')}
              className={`px-2 py-1 rounded-md transition-colors ${
                activeTab === 'go' ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Go Source
            </button>
            <button
              onClick={() => setActiveTab('z3')}
              className={`px-2 py-1 rounded-md transition-colors ${
                activeTab === 'z3' ? 'bg-purple-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Python Z3
            </button>
            <button
              onClick={() => setActiveTab('glsl')}
              className={`px-2 py-1 rounded-md transition-colors ${
                activeTab === 'glsl' ? 'bg-amber-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              GLSL Shader
            </button>
            <button
              onClick={() => setActiveTab('struct')}
              className={`px-2 py-1 rounded-md transition-colors ${
                activeTab === 'struct' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Struct Inspector
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300 transition-colors border border-slate-700"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Code Display Area */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed bg-slate-950/60">
        {activeTab === 'go' ? (
          <pre className="text-slate-300 whitespace-pre">
            <span className="text-purple-400">package</span> omega_cauchy{'\n\n'}
            <span className="text-purple-400">import</span> ({'\n'}
            {'  '}"math"{'\n'}
            {'  '}"sync"{'\n'}
            ){'\n\n'}
            <span className="text-slate-500">// CauchyPixel gestiona 6 Grados de Libertad (6 DoF) y el Tensor de Tensión.</span>{'\n'}
            <span className="text-purple-400">type</span> <span className="text-yellow-300">CauchyPixel</span> <span className="text-purple-400">struct</span> {'{\n'}
            {'  '}PosX, PosY, PosZ <span className="text-cyan-400">float32</span>{'\n'}
            {'  '}RotX, RotY, RotZ <span className="text-cyan-400">float32</span>{'\n'}
            {'  '}TensorTension    <span className="text-cyan-400">float32</span> <span className="text-slate-500">// Vector de tensión de Cauchy</span>{'\n'}
            {'}'}{'\n\n'}
            <span className="text-purple-400">type</span> <span className="text-yellow-300">CauchySandbox</span> <span className="text-purple-400">struct</span> {'{\n'}
            {'  '}Pixels             []<span className="text-yellow-300">CauchyPixel</span>{'\n'}
            {'  '}CoeficienteNemesis <span className="text-cyan-400">float32</span> <span className="text-slate-500">// Factor de disipación exponencial ({coeficienteNemesis})</span>{'\n'}
            {'  '}UmbralRelajacion   <span className="text-cyan-400">float32</span> <span className="text-slate-500">// Suelo térmico para evitar subflujo ({umbralRelajacion})</span>{'\n'}
            {'  '}mu                 sync.RWMutex{'\n'}
            {'}'}{'\n\n'}
            <span className="text-slate-500">// InyectarCargaFisica aplica un vector de fuerza basado en la presión táctil.</span>{'\n'}
            <span className="text-purple-400">func</span> (cs *<span className="text-yellow-300">CauchySandbox</span>) <span className="text-blue-400">InyectarCargaFisica</span>(id <span className="text-cyan-400">int</span>, magnitud <span className="text-cyan-400">float32</span>) {'{\n'}
            {'  '}cs.mu.Lock(){'\n'}
            {'  '}<span className="text-purple-400">defer</span> cs.mu.Unlock(){'\n'}
            {'  '}cs.Pixels[id].TensorTension += magnitud{'\n'}
            {'}'}{'\n\n'}
            <span className="text-slate-500">// UpdateSovereignState aplica la disipación de energía simétrica (Ley Némesis).</span>{'\n'}
            <span className="text-purple-400">func</span> (cs *<span className="text-yellow-300">CauchySandbox</span>) <span className="text-blue-400">UpdateSovereignState</span>(id <span className="text-cyan-400">int</span>) {'{\n'}
            {'  '}cs.mu.Lock(){'\n'}
            {'  '}<span className="text-purple-400">defer</span> cs.mu.Unlock(){'\n'}
            {'  '}{'\n'}
            {'  '}p := &cs.Pixels[id]{'\n'}
            {'  '}<span className="text-purple-400">if</span> p.TensorTension &gt; cs.UmbralRelajacion {'{\n'}
            {'    '}<span className="text-slate-500">// Disipación exponencial: El píxel recupera su forma fluyendo como un fluido</span>{'\n'}
            {'    '}p.TensorTension -= p.TensorTension * cs.CoeficienteNemesis{'\n'}
            {'  '}
            {'}'} <span className="text-purple-400">else</span> {'{\n'}
            {'    '}<span className="text-slate-500">// Reposo absoluto: Limpieza de canales para evitar distorsión permanente</span>{'\n'}
            {'    '}p.TensorTension = 0.0{'\n'}
            {'    '}p.RotX = 0.0{'\n'}
            {'  '}
            {'}'}{'\n'}
            {'}'}
          </pre>
        ) : activeTab === 'z3' ? (
          <pre className="text-slate-300 whitespace-pre">
            <span className="text-purple-400">import</span> z3{'\n\n'}
            <span className="text-purple-400">class</span> <span className="text-yellow-300">CauchyFormalValidator</span>:{'\n'}
            {'    '}"""{'\n'}
            {'    '}Verificación Formal de la Integridad de Tensión.{'\n'}
            {'    '}Asegura que el colapso del estado físico siga el retículo permitido.{'\n'}
            {'    '}"""{'\n'}
            {'    '}<span className="text-purple-400">def</span> <span className="text-blue-400">__init__</span>(self, umbral_maximo=<span className="text-amber-400">{umbralMaximoZ3}</span>):{'\n'}
            {'        '}self.solver = z3.Solver(){'\n'}
            {'        '}self.n_lambda = z3.Real(<span className="text-emerald-400">'n_lambda'</span>){'\n'}
            {'        '}self.tension = z3.Real(<span className="text-emerald-400">'tension'</span>){'\n'}
            {'        '}self.umbral = umbral_maximo{'\n\n'}
            {'    '}<span className="text-purple-400">def</span> <span className="text-blue-400">validar_estado_fisico</span>(self, valor_tension):{'\n'}
            {'        '}self.solver.push(){'\n'}
            {'        '}<span className="text-slate-500"># Axioma de Cauchy: n(lambda) no debe exceder la integridad del cristal Aether</span>{'\n'}
            {'        '}self.solver.add(self.tension == valor_tension){'\n'}
            {'        '}self.solver.add(self.n_lambda == <span className="text-amber-400">1.471881</span> + (self.tension * <span className="text-amber-400">0.15</span>)){'\n\n'}
            {'        '}<span className="text-slate-500"># Restricción: El índice de refracción debe ser menor al límite de ruptura</span>{'\n'}
            {'        '}self.solver.add(self.n_lambda &lt;= self.umbral){'\n\n'}
            {'        '}resultado = self.solver.check(){'\n'}
            {'        '}self.solver.pop(){'\n\n'}
            {'        '}<span className="text-purple-400">if</span> resultado == z3.sat:{'\n'}
            {'            '}<span className="text-purple-400">return</span> <span className="text-amber-400">True</span>{'\n'}
            {'        '}<span className="text-purple-400">else</span>:{'\n'}
            {'            '}<span className="text-yellow-300">print</span>(<span className="text-emerald-400">"[AVISO] Inviabilidad física detectada. Bloqueando bit."</span>){'\n'}
            {'            '}<span className="text-purple-400">return</span> <span className="text-amber-400">False</span>
          </pre>
        ) : activeTab === 'glsl' ? (
          <pre className="text-slate-300 whitespace-pre">
            <span className="text-purple-400">#version 300 es</span>{'\n'}
            <span className="text-purple-400">precision</span> highp float;{'\n\n'}
            <span className="text-cyan-400">uniform</span> samplerCube u_env_map;{'\n'}
            <span className="text-cyan-400">uniform</span> float u_impact_tension; <span className="text-slate-500">// Inyectada desde el núcleo Go</span>{'\n\n'}
            <span className="text-purple-400">in</span> vec3 v_normal;{'\n'}
            <span className="text-purple-400">in</span> vec3 v_eye;{'\n'}
            <span className="text-rose-400">out</span> vec4 fragColor;{'\n\n'}
            <span className="text-purple-400">void</span> <span className="text-blue-400">main</span>() {'{\n'}
            {'    '}<span className="text-slate-500">// Constantes de Cauchy para el Cristal Aether</span>{'\n'}
            {'    '}float A = <span className="text-amber-400">1.471881</span>;{'\n'}
            {'    '}float B = <span className="text-amber-400">0.0210</span>;{'\n\n'}
            {'    '}<span className="text-slate-500">// El índice de refracción muta dinámicamente según la carga física</span>{'\n'}
            {'    '}float n_plasma = A + (u_impact_tension * <span className="text-amber-400">0.15</span>);{'\n\n'}
            {'    '}<span className="text-slate-500">// Cálculo de vectores de refracción con dispersión cromática (RGB Shift)</span>{'\n'}
            {'    '}<span className="text-slate-500">// Simula n(λ) para longitudes de onda específicas</span>{'\n'}
            {'    '}vec3 refr_r = refract(normalize(v_eye), normalize(v_normal), <span className="text-amber-400">1.0</span> / (n_plasma + B));{'\n'}
            {'    '}vec3 refr_g = refract(normalize(v_eye), normalize(v_normal), <span className="text-amber-400">1.0</span> / n_plasma);{'\n'}
            {'    '}vec3 refr_b = refract(normalize(v_eye), normalize(v_normal), <span className="text-amber-400">1.0</span> / (n_plasma - B));{'\n\n'}
            {'    '}float r = texture(u_env_map, refr_r).r;{'\n'}
            {'    '}float g = texture(u_env_map, refr_g).g;{'\n'}
            {'    '}float b = texture(u_env_map, refr_b).b;{'\n\n'}
            {'    '}<span className="text-slate-500">// Feedback emisivo: La belleza como ahorro energético</span>{'\n'}
            {'    '}fragColor = vec4(r, g, b, <span className="text-amber-400">1.0</span>) * (<span className="text-amber-400">1.0</span> + u_impact_tension);{'\n'}
            {'}'}
          </pre>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="text-slate-400 text-xs">
              Live Go Struct State for <span className="text-cyan-400 font-bold">{selectedPixel ? `Pixel #${selectedPixel.id}` : 'Select a pixel in 3D/2D view'}</span>:
            </div>

            {selectedPixel ? (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-200">
                <pre className="text-emerald-400">
                  {`&omega_cauchy.CauchyPixel{
  PosX:          ${selectedPixel.posX.toFixed(4)},
  PosY:          ${selectedPixel.posY.toFixed(4)},
  PosZ:          ${selectedPixel.posZ.toFixed(4)},
  RotX:          ${selectedPixel.rotX.toFixed(4)},
  RotY:          ${selectedPixel.rotY.toFixed(4)},
  RotZ:          ${selectedPixel.rotZ.toFixed(4)},
  TensorTension: ${selectedPixel.tensorTension.toFixed(4)}, // ${
                    selectedPixel.tensorTension > umbralRelajacion
                      ? 'Exponential Dissipation Active (Nemesis)'
                      : 'Absolute Rest Equilibrium'
                  }
  Z3_nLambda:    ${(1.471881 + selectedPixel.tensorTension * 0.15).toFixed(4)}, // ${
                    1.471881 + selectedPixel.tensorTension * 0.15 <= umbralMaximoZ3
                      ? 'Z3 SAT (Refractive Integrity Intact)'
                      : '[AVISO] Inviabilidad física detectada. Bloqueando bit.'
                  }
}`}
                </pre>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                Click any pixel on the 3D viewport or 2D matrix to view its live Go memory struct & Z3 refractive state.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
