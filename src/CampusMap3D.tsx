import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  Text, 
  ContactShadows, 
  Environment, 
  Grid, 
  Sky, 
  Float,
  MeshDistortMaterial,
  MeshTransmissionMaterial,
  BakeShadows
} from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { X, Info, ExternalLink, MapPin, Trees, User, Building2 } from 'lucide-react';
import { Module } from './types';

// Realistic Building Component with facade detailing
interface BuildingProps {
  position: [number, number, number];
  args: [number, number, number];
  color: string;
  title: string;
  moduleId: string;
  onSelect: (id: string) => void;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
  buildingType?: 'glass-tower' | 'concrete-slab' | 'brick-loft' | 'modern-atrium';
}

const Building = ({ position, args, color, title, moduleId, onSelect, isHovered, onHover, buildingType = 'concrete-slab' }: BuildingProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const [width, height, depth] = args;
  
  useFrame((state) => {
    if (groupRef.current) {
      const targetY = isHovered ? 0.4 : 0;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
  });

  return (
    <group 
      position={[position[0], 0, position[2]]}
      onPointerOver={() => onHover(true)} 
      onPointerOut={() => onHover(false)}
      onClick={() => onSelect(moduleId)}
      ref={groupRef}
    >
      {/* Plinth */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[width + 0.5, 0.1, depth + 0.5]} />
        <meshStandardMaterial color="#222" roughness={1} />
      </mesh>

      {/* Main Structure */}
      <mesh position={[0, height / 2 + 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        {buildingType === 'glass-tower' ? (
          <meshPhysicalMaterial 
            color="#a2d2ff" 
            metalness={0.9} 
            roughness={0.05} 
            transmission={0.4} 
            thickness={1} 
            envMapIntensity={2}
          />
        ) : buildingType === 'brick-loft' ? (
          <meshStandardMaterial color="#7a3a23" roughness={0.8} metalness={0} />
        ) : (
          <meshStandardMaterial color={isHovered ? '#A9B388' : color} roughness={0.6} metalness={0.1} />
        )}
      </mesh>

      {/* Facade Detailing (Windows grid) */}
      <group position={[0, height / 2 + 0.1, 0]}>
        {/* Front Windows */}
        <mesh position={[0, 0, depth / 2 + 0.02]}>
          <planeGeometry args={[width * 0.9, height * 0.9]} />
          <meshStandardMaterial 
            color="#111" 
            transparent 
            opacity={0.4} 
            roughness={0.1}
            metalness={0.8}
            onBeforeCompile={(shader) => {
              shader.uniforms.uRows = { value: Math.floor(height * 2) };
              shader.uniforms.uCols = { value: Math.floor(width * 2) };
              shader.fragmentShader = `
                uniform float uRows;
                uniform float uCols;
                ${shader.fragmentShader}
              `.replace(
                `#include <map_fragment>`,
                `#include <map_fragment>
                float grid = step(0.1, fract(vUv.x * uCols)) * step(0.1, fract(vUv.y * uRows));
                diffuseColor.a *= grid;
                `
              );
            }}
          />
        </mesh>
      </group>

      {/* Roof detail */}
      <mesh position={[0, height + 0.15, 0]} castShadow>
        <boxGeometry args={[width + 0.1, 0.1, depth + 0.1]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {isHovered && (
        <Float speed={3} rotationIntensity={0.2} floatIntensity={0.5}>
          <Text
            position={[0, height + 1.5, 0]}
            fontSize={0.5}
            color="#3C3633"
            anchorX="center"
            anchorY="middle"
            font="https://fonts.gstatic.com/s/plusjakartasans/v3/L0xoDFo6C6x_w0S_W-Goy7XvV7-ZpZTo1mPZ.woff"
          >
            {title}
          </Text>
        </Float>
      )}
    </group>
  );
};

// Variety of Trees
const OrganicTree = ({ position, type = 0 }: { position: [number, number, number], type?: number }) => {
  const colors = ["#2d5a27", "#1b4d3e", "#4c7031", "#a9b388"];
  const color = colors[type % colors.length];
  
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.08, 0.8, 8]} />
        <meshStandardMaterial color="#3d2b1f" />
      </mesh>
      {type === 0 ? (
        <mesh position={[0, 1.2, 0]} castShadow>
          <sphereGeometry args={[0.6, 8, 8]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ) : type === 1 ? (
        <mesh position={[0, 1.4, 0]} castShadow>
          <coneGeometry args={[0.5, 1.8, 6]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ) : (
        <group position={[0, 1, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow><boxGeometry args={[0.7, 0.7, 0.7]} /><meshStandardMaterial color={color} /></mesh>
          <mesh position={[0.2, 0.5, 0.2]} castShadow><boxGeometry args={[0.5, 0.5, 0.5]} /><meshStandardMaterial color={color} /></mesh>
        </group>
      )}
    </group>
  );
};

const CampusMap3D = ({ modules, onSelectModule, onClose }: { modules: Module[], onSelectModule: (module: Module) => void, onClose: () => void }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);

  const urbanBuildings = useMemo(() => [
    { id: 'vernacular-architecture', title: 'The Loft', position: [-9, 4, -9] as [number, number, number], args: [4, 8, 4] as [number, number, number], color: '#7a3a23', buildingType: 'brick-loft' as const },
    { id: 'fenestrations', title: 'Skyline Glass', position: [9, 7, -9] as [number, number, number], args: [3, 14, 3] as [number, number, number], color: '#a2d2ff', buildingType: 'glass-tower' as const },
    { id: 'business-sustainable-development', title: 'Corporate Block', position: [0, 8, 9] as [number, number, number], args: [4, 16, 4] as [number, number, number], color: '#4a4e69', buildingType: 'concrete-slab' as const },
    { id: 'alternative-materials', title: 'Atrium Plaza', position: [-10, 3, 10] as [number, number, number], args: [6, 6, 4] as [number, number, number], color: '#9a8c98', buildingType: 'modern-atrium' as const },
    { id: 'sustainable-energy-auditing', title: 'Eco High-Rise', position: [11, 6, 8] as [number, number, number], args: [3, 12, 3] as [number, number, number], color: '#c9ada7', buildingType: 'concrete-slab' as const },
    { id: 'cost-effective', title: 'Value Court', position: [0, 2, -12] as [number, number, number], args: [12, 4, 3] as [number, number, number], color: '#52796f', buildingType: 'concrete-slab' as const }
  ], []);

  const foliage = useMemo(() => Array.from({ length: 120 }).map((_, i) => ({
    id: i,
    position: [(Math.random() - 0.5) * 60, 0, (Math.random() - 0.5) * 60] as [number, number, number],
    type: Math.floor(Math.random() * 3)
  })).filter(t => !urbanBuildings.some(b => Math.hypot(t.position[0] - b.position[0], t.position[2] - b.position[2]) < 6)), [urbanBuildings]);

  const selectedModule = modules.find(m => m.id === selectedBuildingId);

  return (
    <div className="fixed inset-0 z-[100] bg-[#000] flex flex-col md:flex-row overflow-hidden font-sans">
      <div className="flex-1 relative cursor-grab active:cursor-grabbing h-[60vh] md:h-full">
        <Canvas shadows gl={{ antialias: true }}>
          <PerspectiveCamera makeDefault position={[40, 40, 40]} fov={25} />
          <OrbitControls maxPolarAngle={Math.PI / 2.2} minDistance={20} maxDistance={80} dampingFactor={0.05} enableDamping />
          
          <Sky distance={450000} sunPosition={[10, 40, 10]} inclination={0.49} azimuth={0.25} rayleigh={2} />
          <ambientLight intensity={0.4} />
          <directionalLight 
            position={[10, 40, 10]} 
            intensity={2} 
            castShadow 
            shadow-mapSize={[4096, 4096]}
          >
            <orthographicCamera attach="shadow-camera" args={[-40, 40, 40, -40, 0.5, 120]} />
          </directionalLight>

          <Environment preset="city" />
          <BakeShadows />

          <group>
            {/* Ground */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
              <planeGeometry args={[200, 200]} />
              <meshStandardMaterial color="#444" roughness={1} />
            </mesh>

            {/* Urban Grid Roads */}
            {[ -15, -5, 5, 15 ].map((pos) => (
              <React.Fragment key={`road-${pos}`}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos, 0, 0]} receiveShadow>
                  <planeGeometry args={[4, 200]} />
                  <meshStandardMaterial color="#1a1a1a" />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, pos]} receiveShadow>
                  <planeGeometry args={[200, 4]} />
                  <meshStandardMaterial color="#1a1a1a" />
                </mesh>
                {/* Sidewalks */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos + 2.5, 0.01, 0]} receiveShadow>
                  <planeGeometry args={[1, 200]} />
                  <meshStandardMaterial color="#333" />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos - 2.5, 0.01, 0]} receiveShadow>
                  <planeGeometry args={[1, 200]} />
                  <meshStandardMaterial color="#333" />
                </mesh>
              </React.Fragment>
            ))}

            {/* Central Park Water */}
            <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[5, 64]} />
              <MeshDistortMaterial color="#0077b6" speed={1.2} distort={0.2} roughness={0.1} metalness={0.9} />
            </mesh>
          </group>

          {/* High Storied Buildings */}
          {urbanBuildings.map(b => (
            <Building 
              key={b.id} {...b} position={b.position as [number, number, number]}
              onSelect={(id) => setSelectedBuildingId(id === selectedBuildingId ? null : id)}
              isHovered={hoveredId === b.id} 
              onHover={(hovered) => setHoveredId(hovered ? b.id : null)}
              moduleId={b.id}
            />
          ))}

          {/* Environmental Foliage */}
          {foliage.map(t => <OrganicTree key={t.id} position={t.position} type={t.type} />)}

          <ContactShadows resolution={1024} scale={150} blur={4} opacity={0.5} far={40} color="#000" />
        </Canvas>

        {/* HUD UI */}
        <div className="absolute top-10 left-10 z-10 pointer-events-none">
          <div className="flex items-center gap-4">
            <h2 className="text-4xl font-display font-black uppercase tracking-tighter text-white drop-shadow-2xl">URBAN <span className="text-[#A9B388]">GRID</span></h2>
            <div className="px-4 py-1 bg-[#A9B388] text-[10px] font-black uppercase text-[#3C3633] rounded-sm tracking-widest shadow-2xl">V4.0 METRO</div>
          </div>
          <p className="text-[12px] font-display font-bold uppercase tracking-[0.5em] text-white/50 mt-3 mix-blend-difference">High-Density Architectural District</p>
        </div>

        <button onClick={onClose} className="absolute top-10 right-10 z-20 w-14 h-14 bg-white text-[#3C3633] rounded-sm flex items-center justify-center hover:bg-[#A9B388] transition-all shadow-2xl group active:scale-90">
          <X className="w-8 h-8 group-hover:rotate-90 transition-transform duration-500" />
        </button>

        <div className="absolute bottom-10 left-10 z-10 flex flex-col gap-6 pointer-events-none">
          <div className="bg-black/80 backdrop-blur-3xl p-8 border border-white/10 rounded-sm max-w-sm shadow-[0_30px_60px_rgba(0,0,0,0.5)] border-l-4 border-l-[#A9B388]">
            <div className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.2em] text-[#A9B388] mb-5">
              <Building2 className="w-5 h-5" /> District Overview
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[11px] font-black uppercase text-white/40">
                <span>Building Density</span>
                <span className="text-white">High Rise</span>
              </div>
              <div className="flex justify-between items-center text-[11px] font-black uppercase text-white/40">
                <span>Network Grid</span>
                <span className="text-white">Sub-blocks Operational</span>
              </div>
              <div className="flex justify-between items-center text-[11px] font-black uppercase text-white/40 border-t border-white/5 pt-4">
                <span>Reality Index</span>
                <span className="text-[#A9B388]">Ultra Fidelity</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedModule && (
          <motion.div 
            initial={{ x: '100%' }} 
            animate={{ x: 0 }} 
            exit={{ x: '100%' }} 
            transition={{ type: 'spring', damping: 35, stiffness: 250 }} 
            className="w-full md:w-[500px] bg-[#FAF9F6] h-full z-30 flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.2)]"
          >
            <div className="h-96 relative overflow-hidden bg-black group">
              <img src={selectedModule.image} alt={selectedModule.title} className="w-full h-full object-cover opacity-80 transition-all duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6] via-transparent to-transparent" />
              <div className="absolute bottom-12 left-12 right-12 z-10">
                <span className="px-5 py-2 bg-[#A9B388] text-[#3C3633] text-[10px] font-black uppercase tracking-[0.3em] rounded-sm inline-block mb-10 shadow-2xl">{selectedModule.category}</span>
                <h3 className="text-6xl font-display font-black uppercase tracking-tighter text-[#3C3633] leading-[0.85]">{selectedModule.title}</h3>
              </div>
            </div>
            
            <div className="flex-1 p-12 lg:p-14 overflow-y-auto custom-scrollbar">
              <div className="space-y-14">
                <div>
                  <h4 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#3C3633]/20 mb-6 pb-4 border-b border-[#3C3633]/10 italic">Urban Brief</h4>
                  <p className="text-xl font-bold text-[#3C3633]/90 leading-tight uppercase tracking-tighter italic font-serif ">{selectedModule.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-12">
                  <div className="border-l-2 border-[#3C3633]/5 pl-8">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.4em] text-[#3C3633]/30 mb-4">Total Time</span>
                    <span className="text-lg font-black uppercase text-[#3C3633] tracking-tighter">{selectedModule.duration}</span>
                  </div>
                  <div className="border-l-2 border-[#3C3633]/5 pl-8">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.4em] text-[#3C3633]/30 mb-4">Tier Level</span>
                    <span className="text-lg font-black uppercase text-[#3C3633] tracking-tighter">{selectedModule.level}</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#3C3633]/20 mb-8 pb-4 border-b border-[#3C3633]/10 italic">Core Disciplines</h4>
                  <div className="space-y-4">
                    {selectedModule.content.map((item, idx) => (
                      <motion.div 
                        key={idx} 
                        initial={{ opacity: 0, x: -20 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        transition={{ delay: 0.1 * idx }} 
                        className="flex items-center gap-6 p-6 bg-white border border-[#3C3633]/5 text-[12px] font-black uppercase tracking-[0.3em] text-[#3C3633] hover:border-[#A9B388] hover:translate-x-2 transition-all cursor-crosshair shadow-sm"
                      >
                        <div className="w-1.5 h-1.5 bg-[#A9B388] rounded-full ring-4 ring-[#A9B388]/20" />
                        {item}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-12 lg:p-14 border-t border-[#3C3633]/5 bg-[#3C3633]">
              <button onClick={() => onSelectModule(selectedModule)} className="w-full py-8 bg-[#A9B388] text-[#3C3633] font-black uppercase tracking-[0.8em] text-[12px] hover:bg-white transition-all shadow-[0_30px_60px_rgba(0,0,0,0.3)] flex items-center justify-center gap-6 group">
                ENTER DISTRICT <ExternalLink className="w-5 h-5 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform duration-500" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CampusMap3D;
