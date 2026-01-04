/**
 * IMPLEMENTATION: Deterministic Glass Block
 * FIX: Replaced Math.random() with a deterministic noise generator to satisfy React Purity rules.
 * WHERE: src/components/GlassCard.tsx
 */

import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber'; 
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';

interface GlassCardProps {
  position: [number, number, number];
  title: string;
  onClick: () => void;
  isActive: boolean;
}

export const GlassCard = ({ position, title, onClick, isActive }: GlassCardProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);
  
  // 1. DOKU: "DETERMİNİSTİK GÜRÜLTÜ" (ESLint Dostu)
  const noiseTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128; 
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const imgData = ctx.createImageData(128, 128);
      for (let i = 0; i < imgData.data.length; i += 4) {
        // FIX: Math.random yerine Sinüs dalgası kullanarak rastgelelik taklidi yapıyoruz.
        // Bu sayede fonksiyon "Saf" (Pure) oluyor.
        const index = i / 4;
        const x = index % 128;
        const y = Math.floor(index / 128);
        
        // Basit bir gürültü algoritması
        const noise = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        const val = Math.abs(noise) * 255;

        imgData.data[i] = val;
        imgData.data[i + 1] = val;
        imgData.data[i + 2] = val;
        imgData.data[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Animasyon
    const targetScale = isActive ? 1.15 : hovered ? 1.1 : 1.0;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 8);

    if (!hovered && !isActive) {
        meshRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.5 + position[0]) * 0.05;
        meshRef.current.rotation.y = Math.cos(state.clock.getElapsedTime() * 0.5 + position[0]) * 0.05;
    } else if (hovered) {
        const x = (state.mouse.x * window.innerWidth) / 2;
        const y = (state.mouse.y * window.innerHeight) / 2;
        meshRef.current.lookAt(x / 500, y / 500, 5);
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
      <mesh
        ref={meshRef}
        position={position}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick(); }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <boxGeometry args={[2.5, 4, 0.5]} /> 
        
        {/* SİMÜLE EDİLMİŞ CAM MATERYALİ */}
        <meshStandardMaterial 
          color="#ffffff"
          transparent={true}
          opacity={0.5}          // Yarı saydamlık
          roughness={0.4}        // Buzlu görüntü
          metalness={0.9}        // Parlama
          normalMap={noiseTexture} // Deterministik Dalga Dokusu
          normalScale={new THREE.Vector2(0.5, 0.5)}
          side={THREE.DoubleSide}
        />

        {/* Kenar Çizgisi (Vurgu) */}
        <mesh scale={[1.01, 1.01, 1.01]}>
          <boxGeometry args={[2.5, 4, 0.5]} />
          <meshBasicMaterial color="white" wireframe transparent opacity={0.1} />
        </mesh>

        <Text
          position={[0, 0, 0.26]}
          fontSize={0.25}
          color="white" 
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/pressstart2p/v15/e3t4euO8n-pY_5AY7_737rvXNfWbpz2U.woff"
        >
          {title}
        </Text>
      </mesh>
    </Float>
  );
};