import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, Html, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { Droplets, Waves, Info, Building2 } from 'lucide-react';

interface WaterSystem3DProps {
  freshWaterFlow: number;
  greyWaterFlow: number;
  blackWaterFlow: number;
  totalDemand: number;
}

const WaterParticles = ({ count = 15, color, speed = 1, path }: { count?: number, color: string, speed?: number, path: THREE.Vector3[] }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path), [path]);
  
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      offset: i / count,
      velocity: (0.05 * speed) + (Math.random() * 0.02)
    }));
  }, [count, speed]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, i) => {
      p.offset += p.velocity;
      if (p.offset > 1) p.offset = 0;

      const pos = curve.getPointAt(p.offset);
      dummy.position.copy(pos);
      dummy.scale.setScalar(0.06);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(i, dummy.matrix);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.6} />
    </instancedMesh>
  );
};

const BuildingSection = () => {
  return (
    <group>
      {/* Floor Slabs */}
      {[0, 2.5, 5].map((y) => (
        <mesh key={y} position={[0, y, 0]} receiveShadow>
          <boxGeometry args={[10, 0.1, 8]} />
          <meshStandardMaterial color="#112240" transparent opacity={0.2} />
        </mesh>
      ))}

      {/* Internal Walls (Cutaway) */}
      <mesh position={[-5, 2.5, 0]} receiveShadow>
        <boxGeometry args={[0.1, 5, 8]} />
        <meshStandardMaterial color="#112240" transparent opacity={0.1} />
      </mesh>

      {/* Fixtures placeholders */}
      {/* Floor 2 - Kitchen/Pantry */}
      <group position={[2, 2.7, 2]}>
        <mesh castShadow>
          <boxGeometry args={[1, 0.4, 0.6]} />
          <meshStandardMaterial color="#A9B388" />
        </mesh>
        <Html position={[0, 0.5, 0]} center>
          <div className="text-[6px] font-black text-white/40 uppercase whitespace-nowrap">Pantry / Sink</div>
        </Html>
      </group>

      {/* Floor 1 - Bathrooms */}
      <group position={[-3, 0.2, 1]}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.5, 0.8]} />
          <meshStandardMaterial color="#3C3633" />
        </mesh>
        <Html position={[0, 0.7, 0]} center>
          <div className="text-[6px] font-black text-white/40 uppercase whitespace-nowrap">WC (Black Water)</div>
        </Html>
      </group>
      
      <group position={[-1, 0.2, 1]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.3, 0.4]} />
          <meshStandardMaterial color="#26BDE2" />
        </mesh>
        <Html position={[0, 0.5, 0]} center>
          <div className="text-[6px] font-black text-white/40 uppercase whitespace-nowrap">Basin (Grey Water)</div>
        </Html>
      </group>
    </group>
  );
};

const SupplyPiping = () => {
  const path = useMemo(() => [
    new THREE.Vector3(-6, -2, -3), // Underground source
    new THREE.Vector3(-6, 6, -3),   // Main riser
    new THREE.Vector3(-6, 6, 2),    // Roof tank supply
    new THREE.Vector3(2, 6, 2),    // Across roof
  ], []);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(path), [path]);

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 64, 0.05, 8, false]} />
        <meshStandardMaterial color="#26BDE2" transparent opacity={0.4} metalness={1} />
      </mesh>
      <WaterParticles color="#00ffff" path={path} speed={1.2} />
      
      {/* Roof Tank */}
      <mesh position={[2, 6.5, 2]} castShadow>
        <cylinderGeometry args={[1, 1, 1.5, 16]} />
        <meshStandardMaterial color="#26BDE2" transparent opacity={0.3} metalness={0.8} />
      </mesh>
    </group>
  );
};

const DrainageSystems = () => {
  // Grey Water (From sinks/basins)
  const greyPath = useMemo(() => [
    new THREE.Vector3(2, 2.5, 2),   // 2nd floor sink
    new THREE.Vector3(2, 0.1, 2),   // Down to 1st floor
    new THREE.Vector3(-1, 0.1, 1),  // From 1st floor basin
    new THREE.Vector3(-1, -2, 1),   // To underground treatment
  ], []);

  // Black Water (From WCs)
  const blackPath = useMemo(() => [
    new THREE.Vector3(-3, 0.1, 1),  // From WC
    new THREE.Vector3(-3, -2, 1),   // To STP
  ], []);

  return (
    <group>
      {/* Grey Water Pipes */}
      <mesh>
        <tubeGeometry args={[new THREE.CatmullRomCurve3(greyPath), 64, 0.06, 8, false]} />
        <meshStandardMaterial color="#BF8B2E" transparent opacity={0.5} />
      </mesh>
      <WaterParticles color="#BF8B2E" path={greyPath} speed={0.8} count={10} />

      {/* Black Water Pipes */}
      <mesh>
        <tubeGeometry args={[new THREE.CatmullRomCurve3(blackPath), 64, 0.08, 8, false]} />
        <meshStandardMaterial color="#3C3633" transparent opacity={0.6} />
      </mesh>
      <WaterParticles color="#3C3633" path={blackPath} speed={0.6} count={8} />
    </group>
  );
};

const Scene = (props: WaterSystem3DProps) => {
  return (
    <group position={[0, -2, 0]}>
      {/* Soil / Underground context */}
      <mesh position={[0, -2, 0]} receiveShadow>
        <boxGeometry args={[15, 4, 12]} />
        <meshStandardMaterial color="#1a1a1a" transparent opacity={0.3} />
      </mesh>

      <BuildingSection />
      <SupplyPiping />
      <DrainageSystems />

      <gridHelper args={[20, 20, 0x00ffff, 0x004444]} position={[0, 0, 0]} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#00ffff" />
      <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
      
      <ContactShadows resolution={1024} scale={20} blur={2} opacity={0.5} far={10} color="#000000" />
    </group>
  );
};

export const WaterSystem3D = (props: WaterSystem3DProps) => {
  return (
    <div className="w-full h-full relative bg-[#0a192f] rounded-sm overflow-hidden min-h-[500px]">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[12, 10, 12]} fov={35} />
        <OrbitControls 
          enableZoom={true} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={10}
          maxDistance={30}
          autoRotate={false}
        />
        
        <Scene {...props} />
        
        <fog attach="fog" args={['#0a192f', 15, 35]} />
      </Canvas>

      {/* Legend Overlays */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-[#26BDE2] rounded-full animate-pulse" />
          <h2 className="text-[10px] font-black text-white uppercase tracking-widest">Hydraulic Circulation Model</h2>
        </div>
        <p className="text-[8px] text-white/40 uppercase tracking-widest font-bold">Building Utility Layout Section</p>
      </div>

      <div className="absolute bottom-6 left-6 right-6 flex flex-wrap gap-4 pointer-events-none">
        <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-[#26BDE2]" />
            <span className="text-[7px] font-black text-white/40 uppercase">Fresh Water Supply</span>
          </div>
          <div className="text-xs font-black text-[#26BDE2]">{props.totalDemand.toLocaleString()} LPD</div>
        </div>
        <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-[#BF8B2E]" />
            <span className="text-[7px] font-black text-white/40 uppercase">Grey Water Stream</span>
          </div>
          <div className="text-xs font-black text-[#BF8B2E]">{props.greyWaterFlow.toLocaleString()} LPD</div>
        </div>
        <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-[#3C3633]" />
            <span className="text-[7px] font-black text-white/40 uppercase">Black Water Stream</span>
          </div>
          <div className="text-xs font-black text-white">{props.blackWaterFlow.toLocaleString()} LPD</div>
        </div>
      </div>

      {/* Blueprint Grid Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-5" 
           style={{ 
             backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)',
             backgroundSize: '40px 40px'
           }} 
      />
    </div>
  );
};
