import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, ContactShadows, Html, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Thermometer, Fan, ArrowDown, Droplets, Activity } from 'lucide-react';
import { RadiantInputs } from '../lib/radiantMath';

interface RadiantCooling3DProps {
  inputs: RadiantInputs;
  outputs: any;
}

// Custom shader for flowing thermal gradient with entry/exit logic
const FlowShader = {
  uniforms: {
    uTime: { value: 0 },
    uColorEntry: { value: new THREE.Color("#3b82f6") }, // Blue
    uColorExit: { value: new THREE.Color("#ef4444") },  // Red
    uBaseColor: { value: new THREE.Color("#94a3b8") },  // Grey base
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColorEntry;
    uniform vec3 uColorExit;
    uniform vec3 uBaseColor;
    varying vec2 vUv;
    void main() {
      // Flow animation
      float pulse = sin(vUv.x * 50.0 - uTime * 8.0) * 0.5 + 0.5;
      
      // Thermal gradient from entry (blue) to exit (red)
      vec3 thermColor = mix(uColorEntry, uColorExit, vUv.x);
      
      // Highlight the flow
      vec3 finalColor = mix(thermColor, vec3(1.0), pulse * 0.3);
      
      gl_FragColor = vec4(finalColor, 0.9);
    }
  `
};

// Shader for panel surface visualizing heat flux between room and mass
const HeatFlowShader = {
  uniforms: {
    uTime: { value: 0 },
    uMagnitude: { value: 0.5 },
    uColor: { value: new THREE.Color("#60a5fa") },
    uDirection: { value: 1.0 }, // 1.0 for cooling (into panel), -1.0 for heating (out of panel)
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uMagnitude;
    uniform vec3 uColor;
    uniform float uDirection;
    varying vec2 vUv;

    void main() {
      // Create a grid texture representing heat flow
      vec2 st = vUv * 20.0;
      vec2 ipos = floor(st);
      vec2 fpos = fract(st);

      // Distance from center of each cell
      float d = distance(fpos, vec2(0.5));
      
      // Animation pulse based on direction and magnitude
      // Cooling: particles move "into" the slab (d increases with time)
      // Magnitude scales velocity
      float phase = d * 10.0 - uTime * 4.0 * uDirection * (0.5 + uMagnitude);
      float flow = sin(phase) * 0.5 + 0.5;
      
      // Cell mask
      float mask = smoothstep(0.4, 0.2, d);
      
      // Combine
      vec3 finalColor = mix(uColor * 0.3, uColor, flow);
      float alpha = mask * (0.1 + uMagnitude * 0.4);

      gl_FragColor = vec4(finalColor, alpha);
    }
  `
};

const ThermalPanel = ({ width, depth, magnitude, isCooling }: { width: number, depth: number, magnitude: number, isCooling: boolean }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(() => {
    const u = THREE.UniformsUtils.clone(HeatFlowShader.uniforms);
    u.uMagnitude.value = magnitude;
    u.uDirection.value = isCooling ? 1.0 : -1.0;
    u.uColor.value = isCooling ? new THREE.Color("#3b82f6") : new THREE.Color("#f87171");
    return u;
  }, [magnitude, isCooling]);

  useFrame((state) => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} ref={meshRef}>
      <planeGeometry args={[width, depth]} />
      <shaderMaterial
        transparent
        uniforms={uniforms}
        vertexShader={HeatFlowShader.vertexShader}
        fragmentShader={HeatFlowShader.fragmentShader}
        depthWrite={false}
      />
    </mesh>
  );
};

const SnailPipeLayout = ({ position, width, depth, spacing }: { position: [number, number, number], width: number, depth: number, spacing: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const minSide = Math.min(width, depth);
    const turns = Math.floor((minSide / 2) / spacing);
    
    // Create a spiral that goes in then back out for entry/exit
    // For simplicity, one continuous spiral path
    const pointsPerTurn = 64;
    for (let i = 0; i <= turns * pointsPerTurn; i++) {
        const factor = i / (turns * pointsPerTurn);
        const angle = i * (Math.PI * 2 / pointsPerTurn);
        const radius = (1 - factor) * (minSide / 2);
        
        const x = Math.cos(angle) * (width / 2 * radius / (minSide / 2));
        const z = Math.sin(angle) * (depth / 2 * radius / (minSide / 2));
        
        pts.push(new THREE.Vector3(x, 0, z));
    }

    return pts;
  }, [width, depth, spacing]);

  const curve = useMemo(() => {
    if (points.length < 2) return new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0), new THREE.Vector3(1,0,1)]);
    return new THREE.CatmullRomCurve3(points);
  }, [points]);
  
  const uniforms = useMemo(() => THREE.UniformsUtils.clone(FlowShader.uniforms), []);

  useFrame((state) => {
    if (meshRef.current) {
        const mat = meshRef.current.material as THREE.ShaderMaterial;
        mat.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh position={position} ref={meshRef}>
      <tubeGeometry args={[curve, 1000, 0.05, 8, false]} />
      <shaderMaterial 
        args={[FlowShader]} 
        uniforms={uniforms}
        vertexShader={FlowShader.vertexShader} 
        fragmentShader={FlowShader.fragmentShader}
        transparent
      />
    </mesh>
  );
};

const RotatingFan = ({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 10;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Housing */}
      <mesh rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Blades */}
      <group ref={groupRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <boxGeometry args={[0.05, 0.02, 0.8]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
        ))}
      </group>
      {/* Hub */}
      <mesh>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
};

const CoolingParticles = ({ position, floors, floorHeight }: { position: [number, number, number], floors: number, floorHeight: number }) => {
  const count = 40;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const particles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 8,
      y: Math.random() * (floors * floorHeight),
      z: (Math.random() - 0.5) * 8,
      speed: 0.2 + Math.random() * 0.3
    }));
  }, [count, floors, floorHeight]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    particles.forEach((p, i) => {
      p.y -= p.speed * delta * 5;
      if (p.y < 0) p.y = floors * floorHeight;
      
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(0.02 + Math.random() * 0.02);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} position={position}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#60a5fa" transparent opacity={0.3} />
    </instancedMesh>
  );
};

const ServiceDuct = ({ height }: { height: number }) => {
    return (
        <group position={[5.25, height/2, 0]}>
            {/* Duct Enclosure */}
            <mesh>
                <boxGeometry args={[1, height, 2]} />
                <meshStandardMaterial color="#334155" transparent opacity={0.5} />
            </mesh>
            <mesh>
                <boxGeometry args={[1.05, height, 2.05]} />
                <meshStandardMaterial color="#1e293b" wireframe />
            </mesh>
            
            {/* Vertical Risers */}
            <mesh position={[-0.2, 0, 0.4]}>
                <cylinderGeometry args={[0.1, 0.1, height, 16]} />
                <meshStandardMaterial color="#3b82f6" />
            </mesh>
            <mesh position={[0.2, 0, 0.4]}>
                <cylinderGeometry args={[0.1, 0.1, height, 16]} />
                <meshStandardMaterial color="#ef4444" />
            </mesh>
        </group>
    );
};

const BuildingStructure = ({ floors, inputs, outputs }: { floors: number, inputs: any, outputs: any }) => {
  const floorHeight = 4; // Increased for realism
  const totalBuildingHeight = floors * floorHeight;
  const width = 14; 
  const depth = 10;  

  const [showEnvelope, setShowEnvelope] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowEnvelope(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const flowMagnitude = outputs.radiantCapacityPerSqm / 100; // Normalize roughly
  const isCooling = inputs.indoorTemp > inputs.supplyTemp;

  return (
    <group>
      {Array.from({ length: floors }).map((_, i) => (
        <group key={i} position={[0, i * floorHeight, 0]}>
          {/* Floor Slab - Realistic Concrete Look */}
          <mesh position={[0, 0, 0]} receiveShadow>
            <boxGeometry args={[width, 0.3, depth]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.2} roughness={0.7} />
          </mesh>

          {/* Heat Flow Visualization Overlay */}
          <group position={[0, 0.16, 0]}>
            <ThermalPanel 
              width={width - 0.5} 
              depth={depth - 0.5} 
              magnitude={flowMagnitude} 
              isCooling={isCooling} 
            />
          </group>

          {/* Realistic Envelope: Glass and Concrete */}
          <group>
            {/* North/South Transparent Façade */}
            {[-depth/2, depth/2].map((z, idx) => (
              <mesh key={idx} position={[0, floorHeight/2, z]}>
                <boxGeometry args={[width, floorHeight, 0.05]} />
                <meshStandardMaterial 
                  color="#93c5fd" 
                  transparent 
                  opacity={0.15} 
                  metalness={0.9} 
                  roughness={0.1} 
                />
              </mesh>
            ))}

            {/* East/West Façade with Window Slips */}
            {[-width/2, width/2].map((x, idx) => (
              <group key={idx} position={[x, floorHeight/2, 0]}>
                <mesh>
                  <boxGeometry args={[0.2, floorHeight, depth]} />
                  <meshStandardMaterial color="#94a3b8" transparent opacity={0.6} />
                </mesh>
                {/* Horizontal Slit Windows */}
                {[0.2, 0.5, 0.8].map((yFac, yIdx) => (
                   <mesh key={yIdx} position={[0, -floorHeight/2 + floorHeight * yFac, 0]}>
                     <boxGeometry args={[0.25, 0.4, depth - 1]} />
                     <meshStandardMaterial color="#ffffff" transparent opacity={0.3} metalness={1} />
                   </mesh>
                ))}
              </group>
            ))}

            {/* Structural Columns */}
            {[[width/2-0.5, -depth/2+0.5], [-width/2+0.5, -depth/2+0.5], [width/2-0.5, depth/2-0.5], [-width/2+0.5, depth/2-0.5]].map(([x, z], idx) => (
               <mesh key={idx} position={[x, floorHeight/2, z]}>
                 <boxGeometry args={[0.6, floorHeight, 0.6]} />
                 <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.2} />
               </mesh>
            ))}
          </group>

          {/* Snail Pipe Layout - Inside the floor boundaries */}
          <SnailPipeLayout 
            position={[0, 0.16, 0]} 
            width={width - 2} 
            depth={depth - 2} 
            spacing={0.4} 
          />

          {/* Visual Cooling Effect */}
          {showEnvelope && (
            <mesh position={[0, floorHeight/2, 0]}>
              <boxGeometry args={[width - 0.5, floorHeight - 0.1, depth - 0.5]} />
              <meshStandardMaterial color="#60a5fa" transparent opacity={0.03} side={THREE.DoubleSide} />
            </mesh>
          )}
        </group>
      ))}

      <ServiceDuct height={totalBuildingHeight} />
      <CoolingParticles position={[0, 0, 0]} floors={floors} floorHeight={floorHeight} />

      {/* Roof */}
      <mesh position={[0, totalBuildingHeight, 0]} castShadow>
        <boxGeometry args={[width + 0.5, 0.4, depth + 0.5]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
};

const ChillerPlant = () => {
    return (
        <group position={[-15, 0, 0]}>
            {/* Control Room Box */}
            <mesh position={[0, 2, 0]} castShadow>
                <boxGeometry args={[6, 4, 8]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            
            {/* Base */}
            <mesh position={[0, 0, 0]} receiveShadow>
                <boxGeometry args={[8, 0.4, 10]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>

            {/* Twin Cooling Towers on top */}
            {[-2, 2].map((zPos, idx) => (
              <group key={idx} position={[0, 4.5, zPos]}>
                <mesh>
                  <cylinderGeometry args={[1, 1.2, 1, 16]} />
                  <meshStandardMaterial color="#64748b" />
                </mesh>
                <RotatingFan position={[0, 0.5, 0]} rotation={[Math.PI/2, 0, 0]} />
              </group>
            ))}

            {/* Connecting Pipes to building duct riser */}
            <mesh position={[3.5, 1, 0.4]} rotation={[0, 0, Math.PI/2]}>
                <cylinderGeometry args={[0.1, 0.1, 1, 8]} />
                <meshStandardMaterial color="#3b82f6" />
            </mesh>
            <mesh position={[3.5, 2, 0.4]} rotation={[0, 0, Math.PI/2]}>
                <cylinderGeometry args={[0.1, 0.1, 1, 8]} />
                <meshStandardMaterial color="#ef4444" />
            </mesh>

            <Html position={[0, 7, 0]} center>
                <div className="px-2 py-1 bg-slate-800 border border-slate-600 text-white text-[8px] font-black uppercase whitespace-nowrap rounded-sm backdrop-blur-md">
                    Dual Heat Exchange Facility
                </div>
            </Html>
        </group>
    );
};

const RadiantScene = ({ inputs, outputs }: RadiantCooling3DProps) => {
  return (
    <group>
      {/* Architectural Base Grid */}
      <gridHelper args={[50, 50, 0xcbd5e1, 0xf1f5f9]} position={[0, 0.01, 0]} />
      
      {/* Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>

      <BuildingStructure 
        floors={Math.min(inputs.numFloors, 5)} // Cap for visual performance
        inputs={inputs}
        outputs={outputs}
      />

      <ChillerPlant />
      
      {/* Primary Mains (Pipes connecting plant to building duct) */}
      <group position={[-6.375, 1, 0.4]}>
          <mesh rotation={[0, 0, Math.PI/2]}>
              <cylinderGeometry args={[0.1, 0.1, 20.25, 8]} />
              <meshStandardMaterial color="#3b82f6" />
          </mesh>
      </group>
      <group position={[-6.375, 2, 0.4]}>
          <mesh rotation={[0, 0, Math.PI/2]}>
              <cylinderGeometry args={[0.1, 0.1, 20.25, 8]} />
              <meshStandardMaterial color="#ef4444" />
          </mesh>
      </group>

      {/* Lighting */}
      <ambientLight intensity={0.8} />
      <directionalLight 
        position={[10, 20, 10]} 
        intensity={1.2} 
        castShadow 
        shadow-mapSize-width={1024} 
        shadow-mapSize-height={1024} 
      />
      <pointLight position={[-10, 10, -10]} intensity={0.5} />

      <ContactShadows resolution={1024} scale={50} blur={1} opacity={0.4} far={10} color="#64748b" />
    </group>
  );
};

export const RadiantCooling3D = ({ inputs, outputs }: RadiantCooling3DProps) => {
  return (
    <div className="w-full h-full relative bg-[#f1f5f9] rounded-sm overflow-hidden" style={{ minHeight: '600px' }}>
      <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault position={[25, 15, 25]} fov={35} />
        <OrbitControls 
          enableZoom={true} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={10}
          maxDistance={60}
        />
        
        <RadiantScene inputs={inputs} outputs={outputs} />
        
        <fog attach="fog" args={['#f1f5f9', 30, 80]} />
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
          <h2 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">High-Exergy Hydronic System Twin</h2>
        </div>
        <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Dynamic Thermal Mass Boundary Simulation</p>
      </div>

      <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end pointer-events-none">
        <div className="flex gap-4">
          <div className="px-4 py-2 bg-white/80 backdrop-blur-md border border-slate-200 rounded-sm shadow-sm">
            <div className="text-[7px] font-black text-slate-400 uppercase mb-1">Active Capacity</div>
            <div className="text-xs font-black text-blue-600">{outputs.radiantCapacityPerSqm.toFixed(1)} W/m²</div>
          </div>
          <div className="px-4 py-2 bg-white/80 backdrop-blur-md border border-slate-200 rounded-sm shadow-sm">
            <div className="text-[7px] font-black text-slate-400 uppercase mb-1">Daily Energy Removed</div>
            <div className="text-xs font-black text-emerald-600">{outputs.dailyHeatRemovedKWh.toFixed(1)} kWh</div>
          </div>
          <div className="px-4 py-2 bg-white/80 backdrop-blur-md border border-slate-200 rounded-sm shadow-sm">
            <div className="text-[7px] font-black text-slate-400 uppercase mb-1">Flow Velocity</div>
            <div className="text-xs font-black text-cyan-500">{(outputs.totalWaterFlowLPH / 3600).toFixed(2)} L/s</div>
          </div>
        </div>

        <div className="flex flex-col gap-2 items-end">
            <div className="px-4 py-2 bg-white/80 backdrop-blur-md border border-slate-200 rounded-sm shadow-sm flex items-center gap-2">
                <Fan className="w-3 h-3 text-slate-400 animate-spin-slow" />
                <span className="text-[8px] font-black text-slate-800 uppercase tracking-widest">Heat Rejection Active</span>
            </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute top-6 right-6 flex flex-col items-end gap-3">
        <div className="p-3 bg-white/80 backdrop-blur-md border border-slate-200 rounded-sm shadow-sm space-y-2">
             <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="text-[7px] font-black text-slate-600 uppercase">Supply Pipe ({inputs.supplyTemp}°C)</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full" />
                <span className="text-[7px] font-black text-slate-600 uppercase">Return Pipe ({inputs.returnTemp}°C)</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-200 rounded-full opacity-50" />
                <span className="text-[7px] font-black text-slate-600 uppercase">Thermal Gradient Boundary</span>
            </div>
        </div>
      </div>
    </div>
  );
};
