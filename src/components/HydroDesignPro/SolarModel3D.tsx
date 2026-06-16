
import React, { useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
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
  Float
} from '@react-three/drei';
import { EffectComposer, Bloom, SSAO, Selection, Select } from '@react-three/postprocessing';
import * as THREE from 'three';
import * as SunCalc from 'suncalc';
import { SolarInputs, SolarOutputs, STANDARD_PANELS } from '../../lib/solarMath';

interface SolarModel3DProps {
  inputs: SolarInputs;
  outputs: SolarOutputs;
}

const SunpathVisual = ({ lat, lng, dayOfYear }: { lat: number, lng: number, dayOfYear: number }) => {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const date = new Date(2026, 0, 1);
    date.setDate(dayOfYear);
    
    for (let h = 5; h <= 19; h += 0.5) {
      date.setHours(h);
      const pos = SunCalc.getPosition(date, lat, lng);
      const radius = 60;
      const x = radius * Math.cos(pos.altitude) * Math.sin(pos.azimuth + Math.PI);
      const y = radius * Math.sin(pos.altitude);
      const z = radius * Math.cos(pos.altitude) * Math.cos(pos.azimuth + Math.PI);
      
      if (y > 0) pts.push(new THREE.Vector3(x, y, z));
    }
    return pts;
  }, [lat, lng, dayOfYear]);

  if (points.length < 2) return null;

  return (
    <group>
      <line>
        <bufferGeometry attach="geometry" setFromPoints={points} />
        <lineBasicMaterial attach="material" color="#facc15" linewidth={1} transparent opacity={0.3} />
      </line>
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.2]} />
          <meshBasicMaterial color="#facc15" transparent opacity={0.1} />
        </mesh>
      ))}
    </group>
  );
};

const GrassTerrain = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.01, 0]}>
      <planeGeometry args={[70, 70]} />
      <meshStandardMaterial color="#4d7c0f" roughness={0.8} />
    </mesh>
    <Grid 
      infiniteGrid={false}
      args={[70, 70]}
      fadeDistance={50} 
      fadeStrength={5} 
      cellSize={1} 
      sectionSize={5} 
      sectionColor="#3f6212" 
      cellColor="#3f6212" 
      position={[0, -0.005, 0]} 
    />
    <Text position={[0, 0.1, 36]} rotation={[-Math.PI/2, 0, 0]} fontSize={2} color="#ffffff" fillOpacity={0.5}>SITE BOUNDARY</Text>
  </group>
);

const CompoundWall = () => (
  <group>
    <mesh position={[0, 1, 35]} receiveShadow castShadow>
      <boxGeometry args={[70, 2, 0.5]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>
    <mesh position={[0, 1, -35]} receiveShadow castShadow>
      <boxGeometry args={[70, 2, 0.5]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>
    <mesh position={[35, 1, 0]} rotation={[0, Math.PI/2, 0]} receiveShadow castShadow>
      <boxGeometry args={[70, 2, 0.5]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>
    <mesh position={[-35, 1, 0]} rotation={[0, Math.PI/2, 0]} receiveShadow castShadow>
      <boxGeometry args={[70, 2, 0.5]} />
      <meshStandardMaterial color="#64748b" />
    </mesh>
  </group>
);

const ParkingArea = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh rotation={[-Math.PI/2, 0, 0]} receiveShadow>
      <planeGeometry args={[15, 25]} />
      <meshStandardMaterial color="#334155" />
    </mesh>
    {Array.from({ length: 10 }).map((_, i) => (
      <mesh key={i} position={[0, 0.05, -10 + i * 2.2]} rotation={[-Math.PI/2, 0, 0]}>
        <planeGeometry args={[14, 0.1]} />
        <meshStandardMaterial color="white" opacity={0.5} transparent />
      </mesh>
    ))}
    <Text position={[0, 0.5, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={1} color="white">PARKING (10 CARS)</Text>
  </group>
);

const PowerControlStation = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[6, 4, 4]} />
      <meshStandardMaterial color="#ef4444" metalness={0.5} roughness={0.2} />
    </mesh>
    <Edges color="#991b1b" />
    <Text position={[0, 2.5, 2.1]} fontSize={0.3} color="white" fontWeight="black">INVERTER & BATTERY ROOM</Text>
    <Text position={[0, 4.5, 0]} fontSize={1} color="#ef4444" fontWeight="black">POWER CONTROL STATION (PCS)</Text>
    <mesh position={[0, -0.5, 2.01]}>
      <planeGeometry args={[1.5, 2.5]} />
      <meshStandardMaterial color="#b91c1c" />
    </mesh>
  </group>
);

const PowerLines = () => (
  <group>
    {[[-30, -30], [-10, -25], [10, -10], [20, 10]].map((pos, i) => (
      <group key={i} position={[pos[0], 0, pos[1]]}>
        <mesh position={[0, 4, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 7.5, 0]}>
          <boxGeometry args={[4, 0.1, 0.1]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>
    ))}
    <Text position={[25, 8, 15]} fontSize={1} color="#3C3633" fontWeight="bold">HT POWER SUPPLY LINE</Text>
  </group>
);

const SolarPanel = ({ position, rotation, width, height }: { position: [number, number, number], rotation: [number, number, number], width: number, height: number }) => (
  <group position={position} rotation={rotation}>
    {/* Mounting Legs */}
    <mesh position={[width * 0.35, -0.3, 0]} castShadow>
      <cylinderGeometry args={[0.02, 0.02, 0.6]} />
      <meshStandardMaterial color="#64748b" metalness={0.8} />
    </mesh>
    <mesh position={[-width * 0.35, -0.3, 0]} castShadow>
      <cylinderGeometry args={[0.02, 0.02, 0.6]} />
      <meshStandardMaterial color="#64748b" metalness={0.8} />
    </mesh>
    
    {/* Panel Frame */}
    <mesh castShadow>
      <boxGeometry args={[width, 0.04, height]} />
      <meshPhysicalMaterial 
        color="#334155" 
        metalness={0.9} 
        roughness={0.1}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>

    {/* Solar Cells */}
    <mesh position={[0, 0.025, 0]}>
      <boxGeometry args={[width * 0.96, 0.01, height * 0.96]} />
      <meshPhysicalMaterial 
        color="#080e1a" 
        emissive="#1e3a8a" 
        emissiveIntensity={0.1}
        metalness={1} 
        roughness={0.05} 
        reflectivity={1}
      />
    </mesh>

    {/* Grid Lines Visual */}
    <Grid 
      args={[width * 0.96, height * 0.96]} 
      cellSize={0.15} 
      sectionSize={0.3} 
      cellColor="#1e3a8a" 
      sectionColor="#1e40af" 
      rotation={[Math.PI / 2, 0, 0]} 
      position={[0, 0.032, 0]} 
      fadeDistance={10}
      infiniteGrid={false}
    />
  </group>
);

const EVChargingStation = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, 0.05, 0]} receiveShadow>
      <boxGeometry args={[4, 0.1, 6]} />
      <meshStandardMaterial color="#475569" />
    </mesh>
    <mesh position={[-1.8, 1.5, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.1, 3]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.8} />
    </mesh>
    <mesh position={[1.8, 1.5, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.1, 3]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.8} />
    </mesh>
    <group position={[0, 3, 0]} rotation={[0.1, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[4.5, 0.1, 6.5]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {[-1.5, 0.5, 1.5].map((x) => (
        [-2.5, -0.5, 1.5].map((z) => (
          <SolarPanel key={`${x}-${z}`} position={[x*0.7, 0.1, z*0.7]} rotation={[0, 0, 0]} width={0.6} height={0.6} />
        ))
      ))}
    </group>
    <RoundedBox args={[0.6, 1.5, 0.4]} position={[0, 0.75, -2.5]} radius={0.05} smoothness={4} castShadow>
      <meshStandardMaterial color="#f8fafc" />
    </RoundedBox>
    <mesh position={[0, 1.2, -2.25]}>
      <planeGeometry args={[0.4, 0.3]} />
      <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} />
    </mesh>
    <Text position={[0, 1.2, -2.24]} fontSize={0.05} color="white" fontWeight="black">SOLAR EV</Text>
    <group position={[0, 0.4, 1]}>
      <RoundedBox args={[1.8, 0.8, 3.5]} radius={0.1} castShadow>
        <meshStandardMaterial color="#bae6fd" metalness={0.8} roughness={0.1} />
      </RoundedBox>
      <mesh position={[0, 0.3, 1]}>
        <boxGeometry args={[1.6, 0.5, 2]} />
        <meshStandardMaterial color="#0f172a" opacity={0.6} transparent />
      </mesh>
    </group>
  </group>
);

const Tree = ({ position, scale = 1 }: { position: [number, number, number], scale?: number }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.5, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.3, 3]} />
      <meshStandardMaterial color="#451a03" />
    </mesh>
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2}>
      <mesh position={[0, 4, 0]} castShadow>
        <sphereGeometry args={[2, 8, 8]} />
        <meshStandardMaterial color="#15803d" roughness={1} />
      </mesh>
    </Float>
  </group>
);

const Building = ({ width, length, buildingAzimuth }: { width: number, length: number, buildingAzimuth: number }) => {
  return (
    <group rotation={[0, (-buildingAzimuth * Math.PI) / 180, 0]}>
      <group position={[0, 5, 0]}>
        {/* Main Mass */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[width, 10, length]} />
          <meshPhysicalMaterial 
            color="#f8fafc" 
            metalness={0.1} 
            roughness={0.2} 
            reflectivity={0.5}
            clearcoat={0.1}
          />
        </mesh>
        <Edges color="#cbd5e1" scale={1} />
        
        {/* Windows - North/South focus */}
        <group position={[0, 0, length/2 + 0.05]}>
           {[1, 4, 7].map(y => (
             <group key={y} position={[0, y - 5, 0]}>
                <mesh>
                  <boxGeometry args={[width * 0.8, 1.8, 0.1]} />
                  <meshPhysicalMaterial 
                    color="#bae6fd" 
                    transparent 
                    opacity={0.4} 
                    metalness={0.9} 
                    roughness={0.1}
                    transmission={0.5}
                    thickness={1}
                  />
                </mesh>
                <mesh position={[0, 1.0, 0.3]}>
                  <boxGeometry args={[width * 0.85, 0.1, 0.8]} />
                  <meshStandardMaterial color="#64748b" />
                </mesh>
             </group>
           ))}
        </group>
        
        {/* Entrance Area */}
        <mesh position={[width/2 + 0.05, -2.5, 0]} rotation={[0, Math.PI/2, 0]}>
          <boxGeometry args={[6, 5, 0.1]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <Text 
          position={[width/2 + 0.2, 1.5, 0]} 
          rotation={[0, Math.PI/2, 0]} 
          fontSize={1} 
          color="#1e293b" 
          fontWeight="black"
        >
          MAIN LABORATORY
        </Text>

        {/* Parapet Walls */}
        <group position={[0, 5.2, 0]}>
           <mesh position={[0, 0.8, length/2]}><boxGeometry args={[width, 1.6, 0.3]} /><meshStandardMaterial color="#f8fafc" /></mesh>
           <mesh position={[0, 0.8, -length/2]}><boxGeometry args={[width, 1.6, 0.3]} /><meshStandardMaterial color="#f8fafc" /></mesh>
           <mesh position={[width/2, 0.8, 0]} rotation={[0, Math.PI/2, 0]}><boxGeometry args={[length, 1.6, 0.3]} /><meshStandardMaterial color="#f8fafc" /></mesh>
           <mesh position={[-width/2, 0.8, 0]} rotation={[0, Math.PI/2, 0]}><boxGeometry args={[length, 1.6, 0.3]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        </group>

        {/* Service Core */}
        <group position={[width/2 - 4, 6.5, length/2 - 4]}>
           <mesh castShadow receiveShadow>
             <boxGeometry args={[6, 4, 6]} />
             <meshStandardMaterial color="#f1f5f9" />
           </mesh>
           <Edges color="#cbd5e1" />
           <Text position={[0, 2.2, 3.1]} fontSize={0.5} color="#334155" fontWeight="black">STAIRS & LIFTS</Text>
        </group>
      </group>
    </group>
  );
};

const SolarArray = ({ width, length, outputs, inputs }: { width: number, length: number, outputs: SolarOutputs, inputs: SolarInputs }) => {
  const { rowPitch, panelWidth: pW, panelHeight: pH_vis } = outputs;
  const { tilt, panelOrientation: orientation, systemType: type, azimuth, buildingAzimuth } = inputs;
  
  // Requirement: Offset detected roof surface vertically by +1.8 meters 
  const height = inputs.isOptimized ? 2.3 : (type === 'elevated' ? 2.5 : type === 'ballasted' ? 0.3 : 0.5);
  
  const tiltRad = (tilt * Math.PI) / 180;
  const globalAzRad = ((azimuth - 180) * Math.PI) / 180;
  const buildingAzRad = (buildingAzimuth * Math.PI) / 180;
  const relRot = globalAzRad + buildingAzRad; 

  const cosR = Math.cos(relRot);
  const sinR = Math.sin(relRot);

  // Use the same sampling logic for visualization
  const maxDim = Math.max(width, length) * 1.5;
  const gridRows = Math.floor(maxDim / rowPitch) + 10;
  const gridCols = Math.floor(maxDim / (pW + 0.05)) + 10;

  const panels: React.ReactNode[] = [];

  for (let r = 0; r < gridRows; r++) {
    const zPos = (r - (gridRows-1)/2) * rowPitch;
    for (let c = 0; c < gridCols; c++) {
      const xPos = (c - (gridCols-1)/2) * (pW + 0.05);

      const bX = xPos * cosR - zPos * sinR;
      const bZ = xPos * sinR + zPos * cosR;

      const marginX = 1.8;
      const marginZ = 0.5;

      if (Math.abs(bX) <= (width/2 - marginX) && 
          Math.abs(bZ) <= (length/2 - marginZ)) {
        panels.push(
          <SolarPanel 
            key={`${r}-${c}`} 
            position={[xPos, 0, zPos]} 
            width={pW}
            height={pH_vis}
            rotation={[-tiltRad, orientation === 'landscape' ? Math.PI/2 : 0, 0]} 
          />
        );
      }
    }
  }

  return (
    <group position={[0, height, 0]} rotation={[0, relRot, 0]}>
      {panels}
    </group>
  );
};

export const SolarModel3D = ({ inputs, outputs }: SolarModel3DProps) => {
  const sunPosition = useMemo(() => {
    const date = new Date(2026, 0, 1);
    date.setDate(inputs.dayOfYear);
    date.setHours(inputs.hourOfDay);
    const pos = SunCalc.getPosition(date, inputs.lat, inputs.lng);
    const radius = 100;
    const x = -radius * Math.cos(pos.altitude) * Math.sin(pos.azimuth);
    const y = radius * Math.sin(pos.altitude);
    const z = radius * Math.cos(pos.altitude) * Math.cos(pos.azimuth);
    return new THREE.Vector3(x, y, z);
  }, [inputs.dayOfYear, inputs.hourOfDay, inputs.lat, inputs.lng]);

  const isNight = sunPosition.y < 0;

  return (
    <div className="w-full h-full bg-[#f8fafc] relative group">
      <Canvas shadows gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }} id="solar-canvas">
        <color attach="background" args={["#f8fafc"]} />
        <Sky sunPosition={[sunPosition.x, sunPosition.y, sunPosition.z]} turbidity={0.1} rayleigh={0.5} />
        <PerspectiveCamera makeDefault position={[80, 80, 80]} fov={25} />
        <OrbitControls 
          enablePan={true} 
          enableDamping={true}
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={10} 
          maxDistance={300} 
        />
        <Environment preset={isNight ? 'night' : 'city'} />
        <ambientLight intensity={isNight ? 0.05 : 0.4} />
        
        {!isNight && (
          <directionalLight 
            position={[sunPosition.x, sunPosition.y, sunPosition.z]} 
            intensity={2.8} 
            castShadow 
            shadow-mapSize={[4096, 4096]} 
            shadow-camera-left={-120} 
            shadow-camera-right={120} 
            shadow-camera-top={120} 
            shadow-camera-bottom={-120}
            shadow-bias={-0.00005}
          />
        )}

        <Suspense fallback={null}>
          <group position={[0, 0, 0]}>
            <GrassTerrain />
            <CompoundWall />
            <PowerLines />
            
            {/* Environment Detail: Trees */}
            <Tree position={[-30, 0, -30]} scale={1.2} />
            <Tree position={[30, 0, 30]} scale={0.8} />
            <Tree position={[-32, 0, 10]} scale={1.1} />
            <Tree position={[33, 0, -10]} scale={0.9} />

            <ParkingArea position={[-20, 0, -15]} />
            <PowerControlStation position={[25, 2, -25]} />
            <SunpathVisual lat={inputs.lat} lng={inputs.lng} dayOfYear={inputs.dayOfYear} />
            
            <group position={[0, 0, 0]}>
               <Building width={inputs.roofWidth} length={inputs.roofLength} buildingAzimuth={inputs.buildingAzimuth} />
               <group position={[0, 10, 0]} rotation={[0, (-inputs.buildingAzimuth * Math.PI)/180, 0]}>
                  <SolarArray width={inputs.roofWidth} length={inputs.roofLength} inputs={inputs} outputs={outputs} />
               </group>
            </group>

            <EVChargingStation position={[-25, 0, 20]} />
            
            <group position={[40, 0.1, -40]}>
               <Text rotation={[-Math.PI/2, 0, 0]} position={[0, 0, -4]} fontSize={1.5} color="#ef4444" fontWeight="black">N</Text>
               <Text rotation={[-Math.PI/2, 0, 0]} position={[0, 0, 4]} fontSize={1.5} color="#A9B388" fontWeight="black">S</Text>

               <mesh rotation={[-Math.PI/2, 0, 0]} receiveShadow>
                 <circleGeometry args={[5, 32]} />
                 <meshStandardMaterial color="#3C3633" opacity={0.1} transparent />
               </mesh>

               <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.05, -2]}>
                 <coneGeometry args={[0.5, 3, 4]} />
                 <meshStandardMaterial color="#ef4444" />
               </mesh>

               <group position={[0, 0.05, 2]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <coneGeometry args={[0.5, 3, 4]} />
                    <meshStandardMaterial color="#A9B388" emissive="#A9B388" emissiveIntensity={0.5} />
                  </mesh>
                  <Text position={[0, 0.5, 1]} rotation={[-Math.PI/2, 0, 0]} fontSize={1} color="#A9B388" fontWeight="black">TRUE SOUTH</Text>
               </group>
            </group>
          </group>

          <ContactShadows opacity={0.4} scale={150} blur={2.5} far={40} color="#000" position={[0, 0.01, 0]} />
          
          <EffectComposer enableNormalPass multisampling={4}>
            <Bloom luminanceThreshold={1.2} intensity={0.4} levels={8} mipmapBlur />
            <SSAO intensity={15} radius={0.05} luminanceInfluence={0.5} />
          </EffectComposer>
        </Suspense>
      </Canvas>
      <div className="absolute top-8 left-8 p-6 bg-black/5 backdrop-blur-sm border border-black/5 rounded-sm">
         <h4 className="text-xs font-black text-[#3C3633] uppercase tracking-widest mb-1 italic">ISOVIST & BVDU Solar Lab</h4>
         <p className="text-[9px] font-bold text-[#3C3633]/40 uppercase tracking-widest tracking-[0.3em]">Procedural Solar Matrix Active</p>
      </div>
    </div>
  );
};
