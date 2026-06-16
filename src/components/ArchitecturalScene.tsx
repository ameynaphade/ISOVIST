import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshWobbleMaterial, PerspectiveCamera, Environment, Sphere } from '@react-three/drei';
import * as THREE from 'three';

function ArchitecturalForms() {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = state.clock.getElapsedTime() * 0.05;
      group.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.1) * 0.05;
    }
  });

  const forms = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      position: [
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15
      ] as [number, number, number],
      scale: Math.random() * 1.5 + 0.5,
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0] as [number, number, number],
      type: Math.random() > 0.6 ? 'box' : Math.random() > 0.3 ? 'sphere' : 'torus',
      color: i % 3 === 0 ? "#A9B388" : i % 3 === 1 ? "#5F6F52" : "#3C3633"
    }));
  }, []);

  return (
    <group ref={group}>
      {forms.map((form, i) => (
        <Float
          key={i}
          speed={1.5}
          rotationIntensity={0.5}
          floatIntensity={1.5}
          position={form.position}
        >
          {form.type === 'box' ? (
            <mesh rotation={form.rotation} scale={form.scale}>
              <boxGeometry args={[1, 1, 1]} />
              <MeshWobbleMaterial 
                color={form.color} 
                factor={0.3} 
                speed={1} 
                opacity={0.1}
                transparent
              />
            </mesh>
          ) : form.type === 'sphere' ? (
            <mesh rotation={form.rotation} scale={form.scale}>
              <sphereGeometry args={[0.6, 32, 32]} />
              <MeshDistortMaterial 
                color={form.color} 
                speed={2} 
                distort={0.3} 
                radius={1}
                opacity={0.08}
                transparent
              />
            </mesh>
          ) : (
            <mesh rotation={form.rotation} scale={form.scale}>
              <torusGeometry args={[0.5, 0.2, 16, 100]} />
              <meshStandardMaterial 
                color={form.color}
                opacity={0.1}
                transparent
                roughness={0.1}
                metalness={0.8}
              />
            </mesh>
          )}
        </Float>
      ))}
    </group>
  );
}

export default function ArchitecturalScene() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <div className="absolute inset-0 bg-[#F5F2ED]/10 backdrop-blur-sm z-10" />
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 20]} fov={50} />
        <ambientLight intensity={0.8} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        <ArchitecturalForms />
        
        <Environment preset="apartment" />
      </Canvas>
    </div>
  );
}
