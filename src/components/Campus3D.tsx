import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, MeshDistortMaterial, Html, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { Info, X, MapPin, Building2, Droplets, Sun, Wind, Activity, Layout } from 'lucide-react';

interface BuildingInfo {
  id: string;
  name: string;
  type: 'academic' | 'research' | 'sustainable' | 'innovation';
  description: string;
  moduleLink: string;
  icon: any;
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
  geometry: 'box' | 'cylinder' | 'pyramid' | 'torus';
  color: string;
}

const BUILDINGS: BuildingInfo[] = [
  {
    id: 'vernacular-center',
    name: 'Vernacular Hall',
    type: 'academic',
    description: 'A dedicated center for traditional building methods, utilizing earth, timber, and stone with indigenous construction techniques.',
    moduleLink: 'vernacular-architecture',
    icon: Building2,
    position: [-4.5, 1, -4.5],
    scale: [2.2, 2, 2.2],
    geometry: 'box',
    color: '#3C3633'
  },
  {
    id: 'solar-pavilion',
    name: 'Helios Lab',
    type: 'innovation',
    description: 'State-of-the-art laboratory for photovoltaic efficiency testing and passive solar gain simulation.',
    moduleLink: 'solar-pv-potential',
    icon: Sun,
    position: [4, 1.5, -4],
    scale: [1.4, 3, 1.4],
    geometry: 'cylinder',
    color: '#00ffff'
  },
  {
    id: 'hydro-wing',
    name: 'Hydro-Engineering Center',
    type: 'research',
    description: 'Facility for storm-water management research and decentralized wastewater reclamation systems.',
    moduleLink: 'wastewater-reclamation',
    icon: Droplets,
    position: [-4, 0.6, 4],
    scale: [1.8, 1.2, 1.8],
    geometry: 'torus',
    color: '#26BDE2'
  },
  {
    id: 'observation-tower',
    name: 'Sky-Gate Observatory',
    type: 'research',
    description: 'High-altitude environmental sensors monitoring micro-climatic shifts and air quality metrics.',
    moduleLink: 'climate-zones',
    icon: Wind,
    position: [4, 2.5, 4],
    scale: [1, 5, 1],
    geometry: 'box',
    color: '#112240'
  },
  {
    id: 'digital-commons',
    name: 'The Data Hive',
    type: 'innovation',
    description: 'Collaborative space for digital twin modeling and building information management (BIM).',
    moduleLink: 'bim-integration',
    icon: Activity,
    position: [0, 0.5, 3],
    scale: [1.8, 1, 1.8],
    geometry: 'cylinder',
    color: '#A9B388'
  },
  {
    id: 'pyramid-gallery',
    name: 'Symmetry Pavilion',
    type: 'academic',
    description: 'Exploring geometric principles and spatial proportions in modern architectural theory.',
    moduleLink: 'architectural-geometry',
    icon: Layout,
    position: [0, 0.8, -4],
    scale: [2.5, 1.6, 2.5],
    geometry: 'pyramid',
    color: '#F5F5DC'
  }
];

const Building = ({ info, isSelected, onClick }: { info: BuildingInfo, isSelected: boolean, onClick: () => void }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current && isSelected) {
      meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, info.scale[0] * 1.1, 0.1);
      meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, info.scale[1] * 1.1, 0.1);
      meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, info.scale[2] * 1.1, 0.1);
    } else if (meshRef.current) {
      meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, info.scale[0], 0.1);
      meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, info.scale[1], 0.1);
      meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, info.scale[2], 0.1);
    }
  });

  return (
    <group position={info.position}>
      <mesh 
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        {info.geometry === 'box' && <boxGeometry args={[1, 1, 1]} />}
        {info.geometry === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
        {info.geometry === 'pyramid' && <coneGeometry args={[0.7, 1, 4]} />}
        {info.geometry === 'torus' && <torusGeometry args={[0.6, 0.2, 16, 100]} />}

        <meshStandardMaterial 
          color={info.color} 
          transparent 
          opacity={isSelected ? 0.9 : 0.7} 
          metalness={0.8} 
          roughness={0.2} 
          emissive={hovered || isSelected ? info.color : '#000000'}
          emissiveIntensity={hovered ? 0.5 : isSelected ? 1 : 0}
        />
        
        {/* Wireframe edges for high-tech look */}
        <lineSegments>
          {info.geometry === 'box' && <edgesGeometry args={[new THREE.BoxGeometry(1, 1, 1)]} />}
          {info.geometry === 'cylinder' && <edgesGeometry args={[new THREE.CylinderGeometry(0.5, 0.5, 1, 32)]} />}
          {info.geometry === 'pyramid' && <edgesGeometry args={[new THREE.ConeGeometry(0.7, 1, 4)]} />}
          {info.geometry === 'torus' && <edgesGeometry args={[new THREE.TorusGeometry(0.6, 0.2, 16, 100)]} />}
          <lineBasicMaterial color={info.color} linewidth={1} transparent opacity={0.4} />
        </lineSegments>

        {/* Floating Label when hovered or selected */}
        {(hovered || isSelected) && (
          <Html distanceFactor={10} position={[0, info.scale[1] / 2 + 1, 0]}>
            <div className={`px-2 py-1 bg-[#112240] border border-[${info.color}] text-white text-[8px] font-black uppercase whitespace-nowrap rounded-sm backdrop-blur-md shadow-lg pointer-events-none`}>
              {info.name}
            </div>
          </Html>
        )}
      </mesh>

      {/* Explicit Hotspot / Pulse Sphere */}
      <mesh position={[0, info.scale[1] + 0.2, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color={info.color} transparent opacity={0.8} />
        <Float speed={4} rotationIntensity={0} floatIntensity={0.5}>
          <mesh>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshBasicMaterial color={info.color} transparent opacity={0.2} />
          </mesh>
        </Float>
      </mesh>
    </group>
  );
};

const UtilityLines = () => {
  const points = useMemo(() => [
    new THREE.Vector3(-3, 0.1, -3),
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(3, 0.1, -2),
    new THREE.Vector3(3, 0.1, 3),
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(-3, 0.1, 3),
    new THREE.Vector3(-3, 0.1, -3),
  ], []);

  const lineRef = useRef<THREE.LineLoop>(null);

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group ref={lineRef}>
      <lineLoop>
        <bufferGeometry attach="geometry" onUpdate={self => self.setFromPoints(points)} />
        <lineBasicMaterial attach="material" color="#00ffff" linewidth={1} transparent opacity={0.2} />
      </lineLoop>
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  );
};

const CampusModel = ({ onSelectBuilding, selectedBuildingId }: { onSelectBuilding: (id: string | null) => void, selectedBuildingId: string | null }) => {
  return (
    <group rotation={[0, 0, 0]} onClick={() => onSelectBuilding(null)}>
      {/* Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0a192f" transparent opacity={0.3} />
      </mesh>
      
      {/* Grid */}
      <gridHelper args={[20, 40, 0x00ffff, 0x004444]} position={[0, 0, 0]} />

      {/* Buildings */}
      {BUILDINGS.map(b => (
        <Building 
          key={b.id} 
          info={b} 
          isSelected={selectedBuildingId === b.id} 
          onClick={() => onSelectBuilding(b.id)} 
        />
      ))}
      
      {/* Central Floating core */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh position={[0, 3, 0]}>
          <octahedronGeometry args={[0.4, 0]} />
          <MeshDistortMaterial 
            color="#00ffff" 
            speed={4} 
            distort={0.4} 
            radius={1} 
            emissive="#00ffff"
            emissiveIntensity={2}
          />
        </mesh>
      </Float>

      <UtilityLines />
      <ContactShadows resolution={1024} scale={15} blur={2} opacity={0.5} far={10} color="#000000" />
    </group>
  );
};

export const Campus3D = () => {
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const selectedBuilding = BUILDINGS.find(b => b.id === selectedBuildingId);

  return (
    <div className="w-full h-full min-h-[500px] relative bg-[#0a192f] overflow-hidden">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[12, 10, 12]} fov={35} />
        <OrbitControls 
          enableZoom={true} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={10}
          maxDistance={25}
          autoRotate={!selectedBuildingId} 
          autoRotateSpeed={0.5} 
        />
        
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#00ffff" />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        <CampusModel 
          onSelectBuilding={setSelectedBuildingId} 
          selectedBuildingId={selectedBuildingId} 
        />
        
        <fog attach="fog" args={['#0a192f', 10, 30]} />
      </Canvas>
      
      {/* Information Overlay */}
      <AnimatePresence>
        {selectedBuilding && (
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="absolute top-6 right-6 bottom-6 w-80 bg-[#112240]/90 backdrop-blur-xl border border-[#00ffff]/20 rounded-lg p-6 flex flex-col shadow-2xl z-20 pointer-events-auto"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="p-2 bg-[#00ffff]/10 rounded-sm">
                <selectedBuilding.icon className="w-6 h-6 text-[#00ffff]" />
              </div>
              <button 
                onClick={() => setSelectedBuildingId(null)}
                className="p-1 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-white/40" />
              </button>
            </div>

            <h3 className="text-lg font-black text-white uppercase tracking-tighter mb-2">{selectedBuilding.name}</h3>
            <div className="flex gap-2 mb-4">
              <span className="px-2 py-0.5 bg-[#00ffff]/20 text-[#00ffff] text-[8px] font-black uppercase rounded-sm">
                {selectedBuilding.type}
              </span>
              <span className="px-2 py-0.5 bg-white/10 text-white/40 text-[8px] font-black uppercase rounded-sm">
                ID: {selectedBuilding.id}
              </span>
            </div>

            <p className="text-xs text-white/60 leading-relaxed mb-8">
              {selectedBuilding.description}
            </p>

            <div className="mt-auto space-y-3">
              <div className="p-4 bg-white/5 rounded-lg border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-3 h-3 text-[#00ffff]" />
                  <span className="text-[10px] font-black text-white/40 uppercase">Module Location</span>
                </div>
                <div className="text-xs font-bold text-white uppercase tracking-widest">
                  Linked to {selectedBuilding.moduleLink.replace('-', ' ')}
                </div>
              </div>

              <button 
                onClick={() => {
                  // This would ideally navigate to the module
                }}
                className="w-full py-3 bg-[#00ffff] text-[#0a192f] text-[10px] font-black uppercase tracking-widest rounded-md hover:brightness-110 transition-all flex items-center justify-center gap-2"
              >
                Open Module Studio
                <Info className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blueprint Overlay Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-5" 
           style={{ 
             backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)',
             backgroundSize: '40px 40px'
           }} 
      />
      
      {/* Legend / Title */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-[#00ffff] rounded-full animate-pulse" />
          <h2 className="text-xs font-black text-white uppercase tracking-widest">Digital Twin Campus - v2.0</h2>
        </div>
        <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Interact with buildings to explore modules</p>
      </div>
    </div>
  );
};
