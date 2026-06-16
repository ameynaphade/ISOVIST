
import React, { useMemo, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  PerspectiveCamera, 
  OrbitControls, 
  Environment, 
  Text, 
  Grid, 
  Edges, 
  ContactShadows,
  RoundedBox,
  Sky,
  Stars
} from '@react-three/drei';
import { EffectComposer, Bloom, SSAO } from '@react-three/postprocessing';
import * as THREE from 'three';
import { RadiantInputs, RadiantOutputs } from '../../lib/radiantMath';

interface RadiantModel3DProps {
  inputs: RadiantInputs;
  outputs: RadiantOutputs;
}

const IndustrialPipe = ({ start, end, color, speed, flowThickness = 0.08 }: { start: THREE.Vector3, end: THREE.Vector3, color: string, speed: number, flowThickness?: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const path = useMemo(() => {
    const points = [
      start,
      new THREE.Vector3(start.x, end.y, start.z),
      end
    ];
    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0);
  }, [start, end]);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 16;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = color;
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
      <mesh>
        <tubeGeometry args={[path, 64, flowThickness + 0.02, 8, false]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} />
      </mesh>
      <mesh ref={meshRef}>
        <tubeGeometry args={[path, 64, flowThickness, 8, false]} />
        <meshStandardMaterial color={color} map={texture} transparent opacity={0.9} emissive={color} emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
};

const ChillerPlant = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <RoundedBox args={[2.5, 1.8, 4]} radius={0.1} smoothness={4} castShadow>
      <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.1} />
    </RoundedBox>
    <Edges color="#3b82f6" />
    
    <group position={[0, 1.2, 0]}>
       <mesh position={[-0.6, 0, 0]} castShadow>
         <cylinderGeometry args={[0.5, 0.5, 1, 16]} />
         <meshStandardMaterial color="#475569" />
       </mesh>
       <mesh position={[0.6, 0, 0]} castShadow>
         <cylinderGeometry args={[0.5, 0.5, 1, 16]} />
         <meshStandardMaterial color="#475569" />
       </mesh>
    </group>

    <Text position={[0, 2.8, 0]} fontSize={0.2} color="white" fontWeight="black" anchorX="center">OPTIMIZED CHILLER PLANT</Text>
    <Text position={[0, 2.5, 0]} fontSize={0.12} color="#60a5fa" fontWeight="bold" anchorX="center">DOWNSIZED FOR RADIANT MASS</Text>
  </group>
);

const RealisticBuilding = ({ width, depth, height, position }: { width: number, depth: number, height: number, position: [number, number, number] }) => (
  <group position={position}>
    {/* Floor Slab - Deep Gray/Concrete */}
    <mesh receiveShadow position={[0, -0.1, 0]}>
      <boxGeometry args={[width, 0.2, depth]} />
      <meshStandardMaterial color="#475569" metalness={0.2} roughness={0.6} />
    </mesh>

    {/* Walls with Realistic Transparency */}
    <group>
      {/* Back Wall */}
      <mesh position={[0, height/2, -depth/2]} castShadow>
        <boxGeometry args={[width, height, 0.05]} />
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} metalness={0.1} roughness={0.9} />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-width/2, height/2, 0]} castShadow>
        <boxGeometry args={[0.05, height, depth]} />
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} metalness={0.1} roughness={0.9} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[width/2, height/2, 0]} castShadow>
        <boxGeometry args={[0.05, height, depth]} />
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} metalness={0.1} roughness={0.9} />
      </mesh>
      
      {/* Window Panes - Slightly Blueish Glass */}
      <group position={[0, height/2, -depth/2 - 0.01]}>
         <mesh>
           <planeGeometry args={[width * 0.9, height * 0.8]} />
           <meshStandardMaterial color="#93c5fd" transparent opacity={0.1} metalness={1} roughness={0} />
         </mesh>
      </group>
    </group>

    {/* Ceiling Structure */}
    <mesh position={[0, height, 0]}>
      <boxGeometry args={[width, 0.02, depth]} />
      <meshStandardMaterial color="white" transparent opacity={0.05} />
    </mesh>
  </group>
);

const SnailPipeLayout = ({ width, depth, position }: { width: number, depth: number, position: [number, number, number] }) => {
  const points = useMemo(() => {
    const pts = [];
    const margin = 0.5;
    const spacing = 0.4;
    const w = width - margin * 2;
    const d = depth - margin * 2;
    
    // Create Snail/Spiral Path
    let curW = w;
    let curD = d;
    let offset = 0;
    
    while (curW > 0.4 && curD > 0.4) {
      // Outer Rectangle loop
      pts.push(new THREE.Vector3(-curW/2, 0.05, -curD/2));
      pts.push(new THREE.Vector3(curW/2, 0.05, -curD/2));
      pts.push(new THREE.Vector3(curW/2, 0.05, curD/2));
      pts.push(new THREE.Vector3(-curW/2, 0.05, curD/2));
      
      curW -= spacing * 2;
      curD -= spacing * 2;
      
      // Connection to inner loop
      pts.push(new THREE.Vector3(-curW/2, 0.05, curD/2));
    }
    return pts;
  }, [width, depth]);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.2), [points]);

  const gradientMap = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 1;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, '#3b82f6'); // Entry Blue (Cold)
    grad.addColorStop(0.3, '#60a5fa');
    grad.addColorStop(0.7, '#f87171');
    grad.addColorStop(1, '#ef4444'); // Exit Red (Warm)
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);

  return (
    <group position={position}>
      <mesh castShadow>
        <tubeGeometry args={[curve, 500, 0.04, 8, false]} />
        <meshStandardMaterial 
          map={gradientMap} 
          emissive="#3b82f6" 
          emissiveIntensity={0.2} 
          metalness={0.9} 
          roughness={0.1} 
        />
      </mesh>
    </group>
  );
};

const Surroundings = () => (
  <group position={[0, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial color="#0f172a" roughness={0.9} />
    </mesh>
    <Sky sunPosition={[100, 20, 100]} />
    <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
  </group>
);

export const RadiantModel3D = ({ inputs, outputs }: RadiantModel3DProps) => {
  const floorWidth = 8;
  const floorDepth = 6;
  const floorHeight = 2.5;

  return (
    <div className="w-full h-full bg-[#020617] rounded-3xl overflow-hidden relative border border-white/5 shadow-2xl">
      <Canvas shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault position={[35, 25, 35]} fov={22} far={300} />
        <OrbitControls enablePan={true} maxPolarAngle={Math.PI / 2.1} minDistance={20} maxDistance={100} />
        
        <Environment preset="night" />
        <ambientLight intensity={0.3} />
        <directionalLight 
          position={[50, 50, 50]} 
          intensity={2} 
          castShadow 
          shadow-mapSize={[4096, 4096]}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
        />

        <Suspense fallback={null}>
          <group position={[0, -5, 0]}>
            <Surroundings />

            {/* Building Section - Realistic Walls and Snail Pipes */}
            {Array.from({ length: Math.min(10, inputs.numFloors) }).map((_, i) => (
              <group key={i} position={[0, i * floorHeight + floorHeight, 0]}>
                <RealisticBuilding 
                   width={floorWidth} 
                   depth={floorDepth} 
                   height={floorHeight} 
                   position={[0, 0, 0]} 
                />
                <SnailPipeLayout 
                   width={floorWidth} 
                   depth={floorDepth} 
                   position={[0, 0, 0]} 
                />
              </group>
            ))}

            <ChillerPlant position={[10, 0.9, 0]} />

            {/* DOAS Unit Visual */}
            <group position={[-8, 0.6, -6]}>
               <mesh castShadow>
                 <boxGeometry args={[3, 1.2, 2.5]} />
                 <meshStandardMaterial color="#10b981" metalness={0.8} />
               </mesh>
               <Edges color="#34d399" />
               <Text position={[0, 1.2, 0]} fontSize={0.15} color="#10b981" fontWeight="black">DOAS UNIT [LATENT CONTROL]</Text>
            </group>

            {/* FLOW MECHANISM (RADIANT CIRCUIT) */}
            <IndustrialPipe 
              start={new THREE.Vector3(10, 0.5, 0)} 
              end={new THREE.Vector3(floorWidth/2 + 0.5, floorHeight * 2, 0)} 
              color="#3b82f6" 
              speed={2.0} 
            />
            
            <IndustrialPipe 
              start={new THREE.Vector3(floorWidth/2 + 0.5, floorHeight * 2, 0)} 
              end={new THREE.Vector3(0, floorHeight * 2, 0)} 
              color="#60a5fa" 
              speed={1.5} 
            />

            {/* DOAS Ducting (Emerald) */}
            <IndustrialPipe 
              start={new THREE.Vector3(-8, 0.6, -6)} 
              end={new THREE.Vector3(0, floorHeight * 3, 0)} 
              color="#10b981" 
              speed={1.2} 
              flowThickness={0.12}
            />

          </group>
          <ContactShadows opacity={0.4} scale={100} blur={2.5} far={40} color="#000" position={[0, -0.01, 0]} />
          
          <EffectComposer enableNormalPass multisampling={4}>
            <Bloom luminanceThreshold={1.2} intensity={0.5} levels={8} mipmapBlur />
            <SSAO intensity={20} radius={0.05} luminanceInfluence={0.5} />
          </EffectComposer>
        </Suspense>
      </Canvas>

      <div className="absolute top-10 left-10 p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl pointer-events-none">
        <h4 className="text-white text-xs font-black uppercase tracking-[0.4em]">Therma-Mass Visualization</h4>
        <div className="flex items-center gap-4 mt-4">
           <div className="flex items-center gap-2">
             <div className="w-2 h-2 bg-blue-500 rounded-full" />
             <span className="text-[9px] text-white/60 font-bold uppercase tracking-widest">Sensible Circuit</span>
           </div>
           <div className="flex items-center gap-2">
             <div className="w-2 h-2 bg-emerald-500 rounded-full" />
             <span className="text-[9px] text-white/60 font-bold uppercase tracking-widest">Latent Air</span>
           </div>
        </div>
      </div>
    </div>
  );
};
