import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, Html, ContactShadows, useTexture, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { Wind, Thermometer, ArrowRight, Info, Shield, Droplets, ArrowDown, Building2 } from 'lucide-react';

interface EarthTube3DProps {
  tIn: number;
  tOut: number;
  depth: number;
  length: number;
  diameter: number;
  velocity: number;
}

const AirParticles = ({ count = 20, pipePath, velocity, tIn, tOut }: { count?: number, pipePath: THREE.Vector3[], velocity: number, tIn: number, tOut: number }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pipePath), [pipePath]);
  
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      offset: i / count,
      speed: (velocity * 0.1) + (Math.random() * 0.05)
    }));
  }, [count, velocity]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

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
      dummy.scale.setScalar(0.05);
      
      // Color interpolation based on position
      const color = new THREE.Color();
      const tempRange = tIn - tOut;
      const currentTemp = tIn - (tempRange * t);
      const ratio = (currentTemp - 15) / (45 - 15);
      color.setRGB(ratio, 0.4 * (1 - Math.abs(ratio - 0.5) * 2), 1 - ratio);
      
      meshRef.current?.setMatrixAt(i, dummy.matrix);
      meshRef.current?.setColorAt(i, color);
      
      dummy.updateMatrix();
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial transparent opacity={0.6} />
    </instancedMesh>
  );
};

const Pipe = ({ path, diameter, tIn, tOut }: { path: THREE.Vector3[], diameter: number, tIn: number, tOut: number }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path), [path]);
  
  // Create color gradient
  const colors = useMemo(() => {
    const points = 100;
    const array = new Float32Array(points * 3);
    const color = new THREE.Color();
    for (let i = 0; i < points; i++) {
      const t = i / (points - 1);
      const tempRange = tIn - tOut;
      const currentTemp = tIn - (tempRange * t);
      const ratio = (currentTemp - 15) / (45 - 15);
      color.setRGB(ratio, 0.2, 1 - ratio);
      array[i * 3] = color.r;
      array[i * 3 + 1] = color.g;
      array[i * 3 + 2] = color.b;
    }
    return array;
  }, [tIn, tOut]);

  return (
    <mesh castShadow receiveShadow>
      <tubeGeometry args={[curve, 100, diameter / 2, 16, false]} />
      <meshStandardMaterial 
        vertexColors 
        transparent 
        opacity={0.7} 
        metalness={0.6}
        roughness={0.1}
      />
    </mesh>
  );
};

const Building = () => {
  return (
    <group position={[6, 0.5, 0]}>
      {/* Main Structure */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[4, 3, 5]} />
        <meshStandardMaterial color="#112240" transparent opacity={0.4} metalness={0.8} />
      </mesh>
      
      {/* Foundation / Footing */}
      <mesh position={[0, -1, 0]} receiveShadow>
        <boxGeometry args={[4.2, 2, 5.2]} />
        <meshStandardMaterial color="#333" transparent opacity={0.8} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, 3.25, 0]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[4.5, 0.5, 5.5]} />
        <meshStandardMaterial color="#00ffff" transparent opacity={0.2} metalness={1} />
      </mesh>

      {/* Internal Floor */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.8, 0.1, 4.8]} />
        <meshStandardMaterial color="#00ffff" opacity={0.1} transparent />
      </mesh>

      <Html position={[0, 4, 0]} center>
        <div className="px-2 py-1 bg-[#112240] border border-[#00ffff] text-white text-[8px] font-black uppercase whitespace-nowrap rounded-sm backdrop-blur-md">
          Sustainable Habitation Unit
        </div>
      </Html>
    </group>
  );
};

const IntakeTower = () => {
  return (
    <group position={[-6, 0.5, 0]}>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 2, 16]} />
        <meshStandardMaterial color="#00ffff" transparent opacity={0.6} metalness={1} />
      </mesh>
      <mesh position={[0, 2, 0]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={2} />
      </mesh>
      <Html position={[0, 2.5, 0]} center>
        <div className="px-2 py-1 bg-[#112240] border border-[#00ffff] text-white text-[8px] font-black uppercase whitespace-nowrap rounded-sm backdrop-blur-md">
          Air Intake Tower
        </div>
      </Html>
    </group>
  );
};

const Scene = ({ tIn, tOut, depth, length, diameter, velocity }: EarthTube3DProps) => {
  const pipePath = useMemo(() => {
    const start = new THREE.Vector3(-6, 0.5, 0);
    const descend = new THREE.Vector3(-6, -depth, 0);
    const mid1 = new THREE.Vector3(-2, -depth, 1);
    const mid2 = new THREE.Vector3(2, -depth, -1);
    const ascend = new THREE.Vector3(6, -depth, 0);
    const end = new THREE.Vector3(6, 0, 0);
    return [start, descend, mid1, mid2, ascend, end];
  }, [depth]);

  return (
    <group>
      {/* Ground Plane (Sectioned) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 12]} />
        <meshStandardMaterial color="#0a192f" transparent opacity={0.2} />
      </mesh>

      {/* Soil Section */}
      <mesh position={[0, -depth/2 - 1, 0]} receiveShadow>
        <boxGeometry args={[20, depth + 2, 12]} />
        <meshStandardMaterial color="#1a1a1a" transparent opacity={0.4} />
      </mesh>

      <Building />
      <IntakeTower />
      
      <Pipe path={pipePath} diameter={diameter} tIn={tIn} tOut={tOut} />
      <AirParticles pipePath={pipePath} velocity={velocity} tIn={tIn} tOut={tOut} />

      {/* Grid */}
      <gridHelper args={[20, 20, 0x00ffff, 0x004444]} position={[0, 0.01, 0]} />
      
      {/* Global Lights */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#00ffff" />
      <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

      <ContactShadows resolution={1024} scale={20} blur={2} opacity={0.5} far={10} color="#000000" />
    </group>
  );
};

export const EarthTube3D = (props: EarthTube3DProps) => {
  return (
    <div className="w-full h-full relative bg-[#020617] rounded-sm overflow-hidden" style={{ minHeight: '500px' }}>
      <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault position={[12, 8, 12]} fov={35} />
        <OrbitControls 
          enableZoom={true} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={10}
          maxDistance={30}
        />
        
        <Scene {...props} />
        
        <fog attach="fog" args={['#020617', 15, 35]} />
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-[#8B4513] rounded-full animate-pulse" />
          <h2 className="text-[10px] font-black text-white uppercase tracking-widest">Earth-Air Heat Exchange Visualizer</h2>
        </div>
        <p className="text-[8px] text-white/40 uppercase tracking-widest font-bold">3D Geothermal Interaction Map</p>
      </div>

      <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end pointer-events-none">
        <div className="flex gap-4">
          <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
            <div className="text-[7px] font-black text-white/40 uppercase mb-1">Inlet Node</div>
            <div className="text-xs font-black text-red-500">{props.tIn.toFixed(1)}°C</div>
          </div>
          <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
            <div className="text-[7px] font-black text-white/40 uppercase mb-1">Outlet Node</div>
            <div className="text-xs font-black text-cyan-400">{props.tOut.toFixed(1)}°C</div>
          </div>
        </div>

        <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
          <div className="text-[7px] font-black text-white/40 uppercase mb-1">Air Velocity</div>
          <div className="text-xs font-black text-lime-400">{props.velocity.toFixed(1)} m/s</div>
        </div>
      </div>

      {/* Thermal Gradient Legend */}
      <div className="absolute top-6 right-6 flex flex-col items-end gap-2">
        <div className="h-32 w-2 rounded-full relative overflow-hidden bg-white/5 border border-white/10">
          <div className="absolute inset-x-0 bottom-0 top-0 bg-gradient-to-t from-cyan-500 via-yellow-500 to-red-500" />
        </div>
        <div className="text-[8px] font-black text-white/60 uppercase text-right h-full flex flex-col justify-between py-1">
          <span>HOT</span>
          <span>COLD</span>
        </div>
      </div>
    </div>
  );
};
