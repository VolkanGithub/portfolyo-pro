import { Suspense, useState, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { GlassCard } from './components/GlassCard';

// Dinamik Işık
const FollowLight = () => {
  const lightRef = useRef<THREE.PointLight>(null);
  const { viewport } = useThree();
  useFrame((state) => {
    if (!lightRef.current) return;
    const x = (state.mouse.x * viewport.width) / 2;
    const y = (state.mouse.y * viewport.height) / 2;
    lightRef.current.position.set(x, y, 6);
  });
  return <pointLight ref={lightRef} intensity={20} color="#aaddff" distance={20} />;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('ANASAYFA');

  const cards = [
    { id: 'ANASAYFA', x: -4.5 },
    { id: 'HAKKIMDA', x: -1.5 },
    { id: 'PROJELER', x: 1.5 },
    { id: 'ILETISIM', x: 4.5 }
  ];

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: '#101010' }}>
      
      <Canvas camera={{ position: [0, 0, 9], fov: 45 }} gl={{ antialias: true }}>
        <color attach="background" args={['#101010']} />
        
        {/* YANSIMALAR İÇİN ORTAM */}
        <Environment preset="city" />
        <ambientLight intensity={0.5} />
        <FollowLight />

        {/* Camın arkasındaki referans ızgarası */}
        <gridHelper args={[20, 20, '#444444', '#222222']} rotation={[Math.PI/2, 0, 0]} position={[0, 0, -3]} />

        <Suspense fallback={null}>
          <group position={[0, -0.5, 0]}>
            {cards.map((card) => (
              <GlassCard
                key={card.id}
                title={card.id}
                position={[card.x, 0, 0]}
                onClick={() => setActiveTab(card.id)}
                isActive={activeTab === card.id}
              />
            ))}
          </group>
          <ContactShadows position={[0, -3.5, 0]} opacity={0.5} scale={20} blur={2.5} far={10} />
        </Suspense>
      </Canvas>
      
      <div style={{ position: 'absolute', bottom: 30, left: 30, color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace', fontSize: '10px' }}>
        MIMAR_OS // SIMULATED_OPTICS_ENGINE
      </div>
    </div>
  );
}