import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Saflık Kuralı: Rastgelelik render dışında bir kez üretilir [cite: 2026-01-03]
const COUNT = 4000;
const DUST_POSITIONS = new Float32Array(COUNT * 3);
for (let i = 0; i < COUNT * 3; i++) {
  DUST_POSITIONS[i] = (Math.random() - 0.5) * 60;
}

export const BackgroundParticles = () => {
  const mesh = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (!mesh.current) return;
    mesh.current.rotation.y = state.clock.getElapsedTime() * 0.02;
    mesh.current.rotation.z = state.clock.getElapsedTime() * 0.01;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute 
          attach="attributes-position" 
          count={COUNT} 
          array={DUST_POSITIONS} 
          itemSize={3} 
          args={[DUST_POSITIONS, 3]} 
        />
      </bufferGeometry>
      <pointsMaterial size={0.07} color="#00FF41" transparent opacity={0.3} sizeAttenuation={true} />
    </points>
  );
};