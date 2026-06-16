import React, { useMemo, useRef, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  PerspectiveCamera, 
  OrbitControls, 
  Environment, 
  Text, 
  Html, 
  Grid, 
  Edges, 
  ContactShadows,
  RoundedBox,
  Sky,
  Stars
} from '@react-three/drei';
import { EffectComposer, Bloom, SSAO } from '@react-three/postprocessing';
import * as THREE from 'three';
import { HydroInputs, HydroOutputs } from '../../lib/hydroMath';

interface HydrologyModel3DProps {
  inputs: HydroInputs;
  outputs: HydroOutputs;
}

const RectangularTank = ({ position, level, color, label, capacity, current, highlighted = false }: { 
  position: [number, number, number], 
  level: number, 
  color: string, 
  label: string,
  capacity: number,
  current: number,
  highlighted?: boolean
}) => {
  const [hovered, setHovered] = useState(false);
  const width = 1.8;
  const depth = 1.6;
  const height = 1.4;
  const boxLevel = height * Math.max(0.02, Math.min(1, level));

  return (
    <group position={position} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
      {/* Rectangular Tank Shell - Using RoundedBox for Realism */}
      <RoundedBox args={[width, height, depth]} radius={0.05} smoothness={4}>
        <meshPhysicalMaterial 
          transparent 
          opacity={0.15} 
          roughness={0.1} 
          thickness={0.5} 
          metalness={0.4}
          color={highlighted ? color : "#94a3b8"} 
        />
      </RoundedBox>
      <Edges color={highlighted ? color : "#64748b"} opacity={0.5} />
      
      {/* Dynamic Liquid Block */}
      <mesh position={[0, -height/2 + boxLevel/2 + 0.05, 0]}>
        <boxGeometry args={[width - 0.1, boxLevel - 0.1, depth - 0.1]} />
        <meshStandardMaterial 
          color={color} 
          transparent 
          opacity={0.7} 
          metalness={0.5} 
          roughness={0.2}
          emissive={highlighted ? color : "black"}
          emissiveIntensity={highlighted ? 0.3 : 0}
        />
      </mesh>

      {/* Industrial Labeling */}
      <Text 
        position={[0, height/2 + 0.4, 0]} 
        fontSize={0.18} 
        color="#3C3633"
        fontWeight="black"
        anchorX="center"
      >
        {label.toUpperCase()}
      </Text>

      {/* Tooltip HUD */}
      {hovered && (
        <Html distanceFactor={15} position={[0, height/2 + 0.8, 0]} center>
          <div className="bg-white border border-[#3C3633]/10 p-4 rounded-sm shadow-2xl pointer-events-none min-w-[180px] text-[#3C3633] border-l-4 animate-in fade-in zoom-in duration-200" style={{ borderLeftColor: color }}>
            <p className="text-[9px] font-black text-[#3C3633]/40 uppercase tracking-[0.2em] mb-2">{label}</p>
            <div className="flex justify-between items-baseline gap-3">
              <span className="text-2xl font-black tracking-tighter">{current.toLocaleString()} <span className="text-[10px] font-bold text-[#3C3633]/20 uppercase">L</span></span>
              <span className="text-[12px] font-black text-[#A9B388]">{((current / capacity) * 100).toFixed(0)}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#FAF9F6] mt-3 rounded-sm overflow-hidden">
               <div className="h-full rounded-sm" style={{ width: `${(current/capacity)*100}%`, backgroundColor: color }} />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

const IndustrialPipe = ({ start, end, color, speed, flowThickness = 0.12 }: { start: THREE.Vector3, end: THREE.Vector3, color: string, speed: number, flowThickness?: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Realism: Straight line piping (Manhattan routing)
  const path = useMemo(() => {
    // We create a 3-point path for L-shaped or Z-shaped orthogonal connections
    const points = [
      start,
      new THREE.Vector3(start.x, end.y, start.z),
      end
    ];
    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0); // tension 0 for straight lines
  }, [start, end]);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 16;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = color;
    // Segmented industrial flow texture
    for(let i=0; i<128; i+=32) {
      ctx.fillRect(i, 2, 20, 12);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    return tex;
  }, [color]);

  useFrame((state, delta) => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      if (mat.map) mat.map.offset.x -= delta * speed;
    }
  });

  return (
    <group>
      {/* Outer Industrial Casing */}
      <mesh>
        <tubeGeometry args={[path, 64, flowThickness + 0.04, 8, false]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Visual Joint detailing */}
      <mesh position={start}>
        <sphereGeometry args={[flowThickness + 0.06, 16, 16]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={[start.x, end.y, start.z]}>
        <sphereGeometry args={[flowThickness + 0.06, 16, 16]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={end}>
        <sphereGeometry args={[flowThickness + 0.06, 16, 16]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {/* Animated Fluid Core */}
      <mesh ref={meshRef}>
        <tubeGeometry args={[path, 64, flowThickness, 8, false]} />
        <meshStandardMaterial 
            color={color} 
            map={texture} 
            transparent 
            opacity={0.9} 
            emissive={color} 
            emissiveIntensity={0.5} 
        />
      </mesh>
    </group>
  );
};

const BUILDING_WIDTH = 7;
const BUILDING_DEPTH = 5;
const FLOOR_HEIGHT = 1.4;

const RealisticBuilding = ({ floors }: { floors: number }) => {
  return (
    <group>
      {/* Floor Stack */}
      {Array.from({ length: floors }).map((_, i) => (
        <group key={i} position={[0, i * FLOOR_HEIGHT + FLOOR_HEIGHT/2, 0]}>
          <mesh>
            <boxGeometry args={[BUILDING_WIDTH, FLOOR_HEIGHT, BUILDING_DEPTH]} />
            <meshStandardMaterial color="#f8fafc" transparent opacity={0.2} roughness={0.2} metalness={0.1} />
            <Edges color="#cbd5e1" />
          </mesh>

          {/* Windows Cluster */}
          {[-2.5, -0.8, 0.8, 2.5].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.1, BUILDING_DEPTH/2 + 0.01]}>
                <planeGeometry args={[0.7, FLOOR_HEIGHT * 0.6]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.4} metalness={0.8} />
              </mesh>
            </group>
          ))}

          {/* Highlighted WET ZONES (Toilets/Bathrooms) */}
          <mesh position={[BUILDING_WIDTH/2 - 1, 0, -BUILDING_DEPTH/2 + 1]}>
             <boxGeometry args={[1.5, FLOOR_HEIGHT * 0.8, 1.5]} />
             <meshStandardMaterial color="#ef4444" transparent opacity={0.3} emissive="#ef4444" emissiveIntensity={0.2} />
             <Edges color="#ef4444" opacity={0.5} />
             <Text position={[0, 0, 0.76]} fontSize={0.12} color="white" fontWeight="black">WET ZONE</Text>
          </mesh>
        </group>
      ))}

      {/* Riser Cluster from Wet Zones */}
      <group position={[BUILDING_WIDTH/2 - 0.2, (floors * FLOOR_HEIGHT)/2, -BUILDING_DEPTH/2 + 1]}>
         <mesh>
           <cylinderGeometry args={[0.08, 0.08, floors * FLOOR_HEIGHT, 8]} />
           <meshStandardMaterial color="#78350f" metalness={0.8} />
         </mesh>
      </group>
    </group>
  );
};

const Surroundings = () => (
  <group position={[0, 0, 0]}>
    {/* Asphalt Paving / Plinth */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#334155" roughness={0.9} />
    </mesh>
    
    {/* Site Boundary Wall */}
    <mesh position={[0, 0.5, 30]} receiveShadow castShadow>
      <boxGeometry args={[60, 1, 0.3]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>
    <mesh position={[0, 0.5, -30]} receiveShadow castShadow>
      <boxGeometry args={[60, 1, 0.3]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>
    <mesh position={[30, 0.5, 0]} rotation={[0, Math.PI/2, 0]} receiveShadow castShadow>
      <boxGeometry args={[60, 1, 0.3]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>
    <mesh position={[-30, 0.5, 0]} rotation={[0, Math.PI/2, 0]} receiveShadow castShadow>
      <boxGeometry args={[60, 1, 0.3]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>

    {/* Background Context Blocks (Low Poly Buildings) */}
    <group position={[-18, 0, -18]}>
       <mesh position={[0, 8, 0]} castShadow><boxGeometry args={[10, 16, 10]} /><meshStandardMaterial color="#cbd5e1" transparent opacity={0.4} /></mesh>
       <mesh position={[35, 6, -12]} castShadow><boxGeometry args={[12, 12, 12]} /><meshStandardMaterial color="#cbd5e1" transparent opacity={0.4} /></mesh>
    </group>
  </group>
);

export const HydrologyModel3D = ({ inputs, outputs }: HydrologyModel3DProps) => {
  const buildingHeight = inputs.floors * FLOOR_HEIGHT;
  
  // Dynamic Tank Levels based on processed LPD data
  const freshLevel = Math.min(1, (outputs.dailyIndoorDemand * 1.5) / outputs.potableTankVolume);
  const treatedLevel = Math.min(1, outputs.treatedWaterAvailable / (outputs.treatedTankVolume || 100000));
  const sewageLevel = Math.min(1, outputs.totalWastewater / 200000);
  const fireLevel = 1.0; // Fire reserve is always maintained at 100%
  // Positional Constants for Topology Linkage
  const fireGroundPos: [number, number, number] = [-9, 0.7, 4];
  const freshGroundPos: [number, number, number] = [-9, 0.7, -1];
  const freshRoofPos: [number, number, number] = [-BUILDING_WIDTH/2 + 1, buildingHeight + 0.8, 1.8];
  
  const sewageGroundPos: [number, number, number] = [9, 0.7, 4];
  const stpGroundPos: [number, number, number] = [12, 0.5, 0];
  const treatedGroundPos: [number, number, number] = [9, 0.7, -1];
  const treatedRoofPos: [number, number, number] = [BUILDING_WIDTH/2 - 1, buildingHeight + 0.8, 1.8];

  const wetZonePos = new THREE.Vector3(BUILDING_WIDTH/2 - 1, 0.5, -BUILDING_DEPTH/2 + 1);

  return (
    <div className="w-full h-[600px] bg-[#020617] rounded-3xl overflow-hidden relative border border-white/10 shadow-2xl">
      <Canvas shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Sky sunPosition={[100, 20, 100]} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <PerspectiveCamera makeDefault position={[38, 30, 38]} fov={22} far={300} />
        <OrbitControls 
          enablePan={true} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={30} 
          maxDistance={120}
        />
        
        <Environment preset="night" />
        <ambientLight intensity={0.4} />
        <directionalLight position={[50, 50, 50]} intensity={1.8} castShadow shadow-mapSize={[4096, 4096]} />

        <Suspense fallback={null}>
          <group position={[0, -2, 0]}>
            <Surroundings />

            <group position={[0, 0, 0]}>
              {/* Architectural Static Body */}
              <RealisticBuilding floors={inputs.floors} />

              <RectangularTank position={fireGroundPos} level={fireLevel} color="#ef4444" label="FIRE RESERVE" capacity={outputs.fireTankVolume} current={outputs.fireTankVolume} />
              <RectangularTank position={freshGroundPos} level={freshLevel} color="#3b82f6" label="POTABLE SUMP" capacity={outputs.potableTankVolume} current={outputs.dailyIndoorDemand} highlighted={true} />
              
              <RectangularTank position={sewageGroundPos} level={sewageLevel} color="#78350f" label="EFFLUENT SUMP" capacity={200000} current={outputs.totalWastewater} />
              <group position={stpGroundPos}>
                <mesh castShadow><cylinderGeometry args={[1.2, 1.5, 1.5, 24]} /><meshStandardMaterial color="#334155" metalness={0.9} /></mesh>
                <Text position={[0, 1, 0]} fontSize={0.15} color="white" fontWeight="black" anchorX="center">STP UNIT-01</Text>
              </group>
              <RectangularTank position={treatedGroundPos} level={treatedLevel} color="#eab308" label="TREATED STORAGE" capacity={outputs.treatedTankVolume} current={outputs.treatedWaterAvailable} highlighted={true} />

              <RectangularTank position={freshRoofPos} level={freshLevel} color="#3b82f6" label="ROOF FRESH" capacity={outputs.potableTankVolume * 0.4} current={outputs.dailyIndoorDemand * 0.4} />
              <RectangularTank position={treatedRoofPos} level={treatedLevel} color="#eab308" label="ROOF RECYCLED" capacity={outputs.treatedTankVolume * 0.4} current={outputs.treatedWaterAvailable * 0.4} />

              {/* --- ANIMATED FLOW INFRASTRUCTURE (MEP LOGIC) --- */}
              
              {/* 1. External -> Fire (G) -> Fresh (G) */}
              <IndustrialPipe start={new THREE.Vector3(-15, 0.5, 4)} end={new THREE.Vector3(...fireGroundPos)} color="#3b82f6" speed={1.0} />
              <IndustrialPipe start={new THREE.Vector3(...fireGroundPos)} end={new THREE.Vector3(...freshGroundPos)} color="#3b82f6" speed={1.2} />

              {/* 2. Fresh (G) -> Fresh (R) */}
              <IndustrialPipe start={new THREE.Vector3(...freshGroundPos)} end={new THREE.Vector3(...freshRoofPos)} color="#3b82f6" speed={2.0} />

              {/* 3. Fresh (R) -> Wet Zone -> Sewage (G) */}
              <IndustrialPipe start={new THREE.Vector3(...freshRoofPos)} end={wetZonePos} color="#78350f" speed={1.5} />
              <IndustrialPipe start={wetZonePos} end={new THREE.Vector3(...sewageGroundPos)} color="#78350f" speed={1.5} />

              {/* 4. Sewage (G) -> STP -> Treated (G) */}
              <IndustrialPipe start={new THREE.Vector3(...sewageGroundPos)} end={new THREE.Vector3(...stpGroundPos)} color="#78350f" speed={1.2} />
              <IndustrialPipe start={new THREE.Vector3(...stpGroundPos)} end={new THREE.Vector3(...treatedGroundPos)} color="#eab308" speed={2.5} />

              {/* 5. Treated (G) -> Treated (R) */}
              <IndustrialPipe start={new THREE.Vector3(...treatedGroundPos)} end={new THREE.Vector3(...treatedRoofPos)} color="#eab308" speed={2.0} />

              {/* 6. Treated (R) -> Wet Zone (Flush) -> Sewage (G) */}
              <IndustrialPipe start={new THREE.Vector3(...treatedRoofPos)} end={wetZonePos} color="#78350f" speed={1.4} />
            </group>
          </group>
          <ContactShadows opacity={0.4} scale={100} blur={2.5} far={40} color="#000" position={[0, -2, 0]} />
          
          <EffectComposer enableNormalPass multisampling={4}>
            <Bloom luminanceThreshold={1.2} intensity={0.4} levels={8} mipmapBlur />
            <SSAO intensity={15} radius={0.05} luminanceInfluence={0.5} />
          </EffectComposer>
        </Suspense>
      </Canvas>
      
      {/* HUD Meta Overlay */}
      <div className="absolute top-8 left-8 flex items-center gap-4 pointer-events-none">
        <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-2xl">
           <div className="w-8 h-8 opacity-40 border-2 border-slate-300 rounded-full flex items-center justify-center">
              <div className="w-4 h-4 bg-emerald-500 rounded-full animate-pulse" />
           </div>
        </div>
        <div>
          <h4 className="text-sm font-black text-white uppercase tracking-widest">Veridian MEP-Twin</h4>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest opacity-60 italic">Advanced Topology Engine Activated</p>
        </div>
      </div>
    </div>
  );
};

