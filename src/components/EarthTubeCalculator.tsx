import React, { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  RoundedBox, 
  Html, 
  Text, 
  Environment, 
  ContactShadows,
  Edges
} from '@react-three/drei';
import * as THREE from 'three';
import { Wind, Thermometer, Maximize2, Shield, Settings, Info, Download, Trash2, RotateCcw, Box, ArrowRight, Fan, RefreshCw, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { downloadISOVISTReport } from '../lib/reportGenerator';
import { saveCalculationResult } from '../services/calculationService';

// --- Constants & Types ---

const SOIL_PROPERTIES = {
  'dry_clay': { name: 'Dry Clay', k: 0.25, density: 1450, color: '#8B4513' },
  'wet_clay': { name: 'Wet Clay', k: 1.50, density: 1800, color: '#5D4037' },
  'sand': { name: 'Sand', k: 0.30, density: 1500, color: '#D2B48C' },
};

const AIR_CONSTANTS = {
  rho: 1.184, // kg/m³
  Cp: 1006,   // J/kg·K
  k_air: 0.026, // W/m·K
  nu: 1.56e-5, // m²/s
  Pr: 0.71,
};

// --- 3D Components ---

const FanBlades = () => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * 10;
    }
  });

  return (
    <group ref={groupRef}>
      {[0, Math.PI * 2 / 3, Math.PI * 4 / 3].map((angle, i) => (
        <mesh key={i} rotation={[0, 0, angle]}>
          <boxGeometry args={[0.05, 0.4, 0.01]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

const AirParticles = ({ count = 30, pipePath, velocity, tIn, tOut }: { count?: number, pipePath: THREE.Vector3[], velocity: number, tIn: number, tOut: number }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pipePath), [pipePath]);
  
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      offset: i / count,
      speed: (velocity * 0.05) + (Math.random() * 0.02)
    }));
  }, [count, velocity]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, i) => {
      p.offset += p.speed * delta;
      if (p.offset > 1) p.offset = 0;

      const t = p.offset;
      const pos = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      
      dummy.position.copy(pos);
      dummy.lookAt(pos.clone().add(tangent));
      dummy.scale.setScalar(0.08);
      
      // Color interpolation: Red (Hot) -> Blue (Cold)
      // t=0 is Inlet, t=1 is Outlet
      const hotColor = new THREE.Color('#ef4444');
      const coldColor = new THREE.Color('#38bdf8');
      color.copy(hotColor).lerp(coldColor, t);
      
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(i, dummy.matrix);
      meshRef.current?.setColorAt(i, color);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial transparent opacity={0.8} />
    </instancedMesh>
  );
};

const HouseCutaway = ({ width = 8, length = 6, height = 5 }) => {
  return (
    <group position={[6, height/2, 0]}>
      {/* Floor */}
      <mesh position={[0, -height/2 + 0.05, 0]} receiveShadow>
        <boxGeometry args={[width, 0.1, length]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      
      {/* Back Wall */}
      <mesh position={[0, 0, -length/2 + 0.05]} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.1]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      
      {/* Side Walls (Left and Right) */}
      <mesh position={[-width/2 + 0.05, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, height, length]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[width/2 - 0.05, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, height, length]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      
      {/* Ceiling */}
      <mesh position={[0, height/2 - 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.1, length]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.3} />
      </mesh>
      
      {/* Interior Elements (Simplified Furniture/Rooms) */}
      <group position={[-1.5, -height/2 + 0.3, -1]}>
        <RoundedBox args={[2, 0.6, 1.5]} radius={0.05}>
          <meshStandardMaterial color="#cbd5e1" />
        </RoundedBox>
        <Text position={[0, 0.5, 0]} fontSize={0.2} color="#334155" fontWeight="bold">Living Space</Text>
      </group>
      <group position={[2, -height/2 + 0.5, 1.5]}>
        <boxGeometry args={[1.5, 1, 1]} />
        <meshStandardMaterial color="#94a3b8" />
        <Text position={[0, 0.7, 0]} fontSize={0.2} color="#334155" fontWeight="bold">Kitchen</Text>
      </group>

      {/* Outlet Vents */}
      <group position={[0, -height/2 + 0.06, 0]}>
         <mesh rotation={[-Math.PI/2, 0, 0]}>
           <planeGeometry args={[0.5, 0.5]} />
           <meshStandardMaterial color="#334155" metalness={0.8} />
         </mesh>
         <Edges color="#000" />
      </group>
    </group>
  );
};

const SubterraneanSection = ({ depth = 3 }) => {
  return (
    <group position={[0, 0, 0]}>
      {/* Topsoil Layer (Thin) */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[25, 0.5, 12]} />
        <meshStandardMaterial color="#3d2b1f" />
      </mesh>
      
      {/* Deeper Soil Layer */}
      <mesh position={[0, -depth - 1, 0]} receiveShadow>
        <boxGeometry args={[25, depth * 2 + 1, 12]} />
        <meshStandardMaterial color="#1a1a1a" transparent opacity={0.6} />
      </mesh>
      
      {/* Soil Density Indicator Lines */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[0, -i - 0.5, 6.01]} rotation={[0, 0, 0]}>
          <boxGeometry args={[25, 0.02, 0.02]} />
          <meshStandardMaterial color="#ffffff" opacity={0.1} transparent />
        </mesh>
      ))}
    </group>
  );
};

const IntakeUnit = () => {
  return (
    <group position={[-8, 0.6, 0]}>
      {/* Intake Housing */}
      <RoundedBox args={[0.8, 1.2, 0.8]} radius={0.05} castShadow>
        <meshStandardMaterial color="#cbd5e1" />
      </RoundedBox>
      <mesh position={[0, 0.2, 0.41]}>
        <circleGeometry args={[0.3, 32]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <group position={[0, 0.2, 0.42]}>
        <FanBlades />
      </group>
      
      <Html position={[0, 1, 0]} center>
         <div className="bg-[#3C3633] text-white text-[7px] font-black uppercase px-2 py-1 rounded-sm shadow-xl">Inlet System</div>
      </Html>
    </group>
  );
};

const PipeSystem = ({ path, diameter, tIn, tOut }: { path: THREE.Vector3[], diameter: number, tIn: number, tOut: number }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path), [path]);
  
  return (
    <group>
      <mesh castShadow receiveShadow>
        <tubeGeometry args={[curve, 64, diameter / 2, 16, false]} />
        <meshStandardMaterial 
          color="#334155"
          transparent 
          opacity={0.4} 
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

const InteractiveScene = ({ inputs, results }: { inputs: any, results: any }) => {
  const pipePath = useMemo(() => {
    const start = new THREE.Vector3(-8, 0.6, 0); // At Intake
    const drop = new THREE.Vector3(-8, -inputs.depth, 0); // Drop to depth
    const tunnel = new THREE.Vector3(0, -inputs.depth, 0.5); // Mid tunnel
    const approach = new THREE.Vector3(6, -inputs.depth, 0); // Approach house
    const vent = new THREE.Vector3(6, 0.5, 0); // Up into room
    return [start, drop, tunnel, approach, vent];
  }, [inputs.depth, inputs.length]);

  return (
    <group>
      <SubterraneanSection depth={inputs.depth} />
      <HouseCutaway />
      <IntakeUnit />
      <PipeSystem path={pipePath} diameter={0.3} tIn={inputs.tIn} tOut={results?.tOut || 22} />
      <AirParticles pipePath={pipePath} velocity={inputs.velocity} tIn={inputs.tIn} tOut={results?.tOut || 22} />
      
      <ambientLight intensity={0.5} />
      <spotLight position={[-10, 15, 10]} angle={0.3} penumbra={1} intensity={2} castShadow />
      <pointLight position={[5, 5, 5]} intensity={1} color="#38bdf8" />
      
      <ContactShadows position={[0, -0.01, 0]} opacity={0.4} scale={30} blur={2} far={4} />
      <Environment preset="city" />
    </group>
  );
};

// --- Main Component ---

export const EarthTubeCalculator = ({ user }: { user: any }) => {
  const [inputs, setInputs] = useState({
    tIn: 38,
    depth: 3,
    length: 60,
    velocity: 2.5,
    soilType: 'wet_clay' as keyof typeof SOIL_PROPERTIES,
  });

  const [results, setResults] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Calculate System Performance
  const calculateResult = () => {
    setIsCalculating(true);
    // Simulation lag for effect
    setTimeout(() => {
      const soil = SOIL_PROPERTIES[inputs.soilType];
      
      // Calculate effective soil temperature at depth
      // Ground average is ~22C in tropical/sub-tropical
      const tMean = 22;
      const tSoilEffective = tMean + (inputs.tIn - tMean) * Math.exp(-inputs.depth / 1.5);
      
      // Effectiveness-NTU calculation
      const area = Math.PI * Math.pow(0.3 / 2, 2); // 300mm pipe
      const mDot = AIR_CONSTANTS.rho * area * inputs.velocity;
      
      const re = (inputs.velocity * 0.3) / AIR_CONSTANTS.nu;
      const nu_val = 0.023 * Math.pow(re, 0.8) * Math.pow(AIR_CONSTANTS.Pr, 0.3);
      const h = (nu_val * AIR_CONSTANTS.k_air) / 0.3;
      
      const u = 1 / ((1 / (h * Math.PI * 0.3)) + 0.1); // Simplified resistance
      const ntu = (u * inputs.length) / (mDot * AIR_CONSTANTS.Cp);
      
      const tOut = tSoilEffective + (inputs.tIn - tSoilEffective) * Math.exp(-ntu);
      const coolingRate = mDot * AIR_CONSTANTS.Cp * (inputs.tIn - tOut);

      setResults({
        tOut,
        tSoilEffective,
        coolingRate,
        ntu
      });
      setIsCalculating(false);
    }, 100);
  };

  const handleGenerateReport = async () => {
    if (!results) return;
    setIsGenerating(true);
    try {
      const reportData = {
        calculatorName: "Earth-Air Heat Exchanger (EAHE)",
        userIdentifier: user?.name || "ISOVIST-USER",
        efficiencyPercentage: Math.round(Math.min(100, (inputs.tIn - results.tOut) / (inputs.tIn - results.tSoilEffective) * 100)),
        inputs: [
          { parameter: "Inlet Temperature", value: inputs.tIn.toFixed(1), unit: "°C" },
          { parameter: "Burial Depth", value: inputs.depth.toString(), unit: "m" },
          { parameter: "Tube Length", value: inputs.length.toString(), unit: "m" },
          { parameter: "Airflow Speed", value: inputs.velocity.toString(), unit: "m/s" },
          { parameter: "Soil Type", value: SOIL_PROPERTIES[inputs.soilType].name, unit: "Type" }
        ],
        results: [
          { metric: "Outlet Temperature", value: results.tOut.toFixed(1), remark: "°C" },
          { metric: "Cooling Capacity", value: Math.round(results.coolingRate).toLocaleString(), remark: "Watts" },
          { metric: "Effective Soil Temp", value: results.tSoilEffective.toFixed(1), remark: "°C at depth" },
          { metric: "System NTU", value: results.ntu.toFixed(2), remark: "Heat Transfer Units" }
        ]
      };

      await downloadISOVISTReport(reportData);
      
      if (user) {
        await saveCalculationResult(user.uid, {
          moduleId: 'earth-tube',
          calculatorName: reportData.calculatorName,
          efficiency: reportData.efficiencyPercentage,
          inputs: reportData.inputs,
          results: reportData.results
        });
      }
    } catch (err) {
      console.error("ISOVIST Report generation/saving failed:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    calculateResult();
  }, [inputs]);

  return (
    <div className="w-full bg-[#FAF9F6] p-6 md:p-10 rounded-sm border border-[#3C3633]/5 shadow-sm font-sans flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row gap-8 min-h-[600px]">
        {/* Sidebar Controls */}
        <div className="w-full lg:w-[400px] bg-white p-8 rounded-sm border border-[#3C3633]/5 shadow-md flex flex-col justify-between">
          <div className="space-y-8">
            <div className="flex items-center gap-4 border-b border-[#3C3633]/5 pb-4">
               <div className="w-10 h-10 bg-[#3C3633] rounded-sm flex items-center justify-center text-white">
                  <Wind className="w-5 h-5" />
               </div>
               <div>
                  <h2 className="text-[11px] font-black uppercase tracking-widest text-[#3C3633]">System Controls</h2>
                  <p className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/40">EAHE Parameter Selection</p>
               </div>
            </div>

            <div className="space-y-6">
              {/* Inlet Temp */}
              <div className="space-y-3">
                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-[#3C3633]">
                   <span>Inlet Air Temperature</span>
                   <span className="text-[#ef4444]">{inputs.tIn}°C</span>
                 </div>
                 <input 
                   type="range" min="25" max="45" step="1" value={inputs.tIn}
                   onChange={(e) => setInputs({...inputs, tIn: parseInt(e.target.value)})}
                   className="w-full h-1 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#ef4444]"
                 />
              </div>

              {/* Burial Depth */}
              <div className="space-y-3">
                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-[#3C3633]">
                   <span>Burial Depth (m)</span>
                   <span>{inputs.depth}m</span>
                 </div>
                 <input 
                   type="range" min="1" max="4" step="0.5" value={inputs.depth}
                   onChange={(e) => setInputs({...inputs, depth: parseFloat(e.target.value)})}
                   className="w-full h-1 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#3c3633]"
                 />
              </div>

              {/* Tube Length */}
              <div className="space-y-3">
                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-[#3C3633]">
                   <span>Tube Length (m)</span>
                   <span>{inputs.length}m</span>
                 </div>
                 <input 
                   type="range" min="20" max="100" step="5" value={inputs.length}
                   onChange={(e) => setInputs({...inputs, length: parseInt(e.target.value)})}
                   className="w-full h-1 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#3c3633]"
                 />
              </div>

              {/* Airflow Velocity */}
              <div className="space-y-3">
                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-[#3C3633]">
                   <span>Airflow Speed</span>
                   <span>{inputs.velocity} m/s</span>
                 </div>
                 <input 
                   type="range" min="0.5" max="5.0" step="0.1" value={inputs.velocity}
                   onChange={(e) => setInputs({...inputs, velocity: parseFloat(e.target.value)})}
                   className="w-full h-1 bg-[#3C3633]/10 rounded-sm appearance-none cursor-pointer accent-[#38bdf8]"
                 />
              </div>

              {/* Soil Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#3C3633]/40">Active Substrata</label>
                <select 
                  value={inputs.soilType}
                  onChange={(e) => setInputs({...inputs, soilType: e.target.value as keyof typeof SOIL_PROPERTIES})}
                  className="w-full bg-[#FAF9F6] border border-[#3C3633]/10 rounded-sm p-4 text-[10px] font-black uppercase tracking-widest outline-none focus:border-[#A9B388] text-[#3C3633]"
                >
                  {Object.entries(SOIL_PROPERTIES).map(([id, s]) => <option key={id} value={id}>{s.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-[#3C3633]/5">
            <button 
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="w-full py-4 bg-[#3C3633] text-white rounded-sm text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-[#524B47] transition-all disabled:opacity-50"
            >
               {isGenerating ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
               {isGenerating ? 'Generating Dossier...' : 'Export Technical Spec'}
            </button>
          </div>
        </div>

        {/* 3D Visualizer & Results */}
        <div className="flex-1 flex flex-col gap-8">
           {/* Results Ribbon */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-sm border border-[#3C3633]/5 shadow-sm flex flex-col justify-center gap-2 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#8B4513]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/40">Ground Temp</span>
                <span className="text-3xl font-black text-[#3C3633]">{results?.tSoilEffective.toFixed(1)} <span className="text-sm opacity-40">°C</span></span>
              </div>
              <div className="bg-white p-6 rounded-sm border border-[#3C3633]/5 shadow-sm flex flex-col justify-center gap-2 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#38bdf8]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/40">Exit Air Temp</span>
                <span className="text-3xl font-black text-[#38bdf8]">{results?.tOut.toFixed(1)} <span className="text-sm opacity-40">°C</span></span>
              </div>
              <div className="bg-white p-6 rounded-sm border border-[#3C3633]/5 shadow-sm flex flex-col justify-center gap-2 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#3C3633]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-[#3C3633]/40">Cooling Power</span>
                <span className="text-3xl font-black text-[#3C3633]">{Math.round(results?.coolingRate || 0)} <span className="text-sm opacity-40">W</span></span>
              </div>
           </div>

           {/* Full Width 3D Stage */}
           <div className="flex-1 min-h-[500px] bg-[#FAF9F6] rounded-sm border-2 border-[#3C3633]/5 relative group overflow-hidden">
              <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
                 <PerspectiveCamera makeDefault position={[18, 12, 18]} fov={35} />
                 <OrbitControls 
                    enableZoom={true} 
                    maxPolarAngle={Math.PI / 2.1} 
                    minDistance={10}
                    maxDistance={40}
                 />
                 
                 <Suspense fallback={null}>
                    <InteractiveScene inputs={inputs} results={results} />
                 </Suspense>

                 <fog attach="fog" args={['#FAF9F6', 20, 60]} />
              </Canvas>

              {/* HUD / Indicators */}
              <div className="absolute top-8 left-8 pointer-events-none">
                 <div className="bg-white/80 backdrop-blur-md p-6 rounded-sm border border-[#3C3633]/5 shadow-2xl">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-[#3C3633] mb-4">Thermal State Monitor</h3>
                    <div className="space-y-4">
                       <div className="flex items-center gap-4">
                          <div className="w-3 h-3 bg-[#ef4444] rounded-full" />
                          <span className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/60">Ambient Intake</span>
                       </div>
                       <div className="flex items-center gap-4">
                          <div className="w-3 h-3 bg-[#38bdf8] rounded-full" />
                          <span className="text-[8px] font-black uppercase tracking-widest text-[#3C3633]/60">Geothermal Cooling</span>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="pt-8 border-t border-[#3C3633]/10 flex flex-col items-center">
         <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#3C3633]/30 text-center">
            Self-learning Modules by ISOVIST (an Initiative of BVDUCOA Pune)
         </p>
         <div className="flex gap-4 mt-6">
            <div className="px-3 py-1 bg-[#3C3633] text-white text-[7px] font-bold uppercase tracking-widest rounded-full">Unit 003-TER</div>
            <div className="px-3 py-1 bg-[#FAF9F6] border border-[#3C3633]/10 text-[#3C3633]/60 text-[7px] font-bold uppercase tracking-widest rounded-full">Educational License</div>
         </div>
      </div>
    </div>
  );
};
