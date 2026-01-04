import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateTextPositions, generateArchitectIcon } from '../utils/ShapeGenerator';
import gsap from 'gsap';

// LINTER FIX: Rastgelelik bileşen dışına alındı (Pure Function kuralı)
const PARTICLE_COUNT = 12000;
const INITIAL_POSITIONS = new Float32Array(PARTICLE_COUNT * 3);
for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
  INITIAL_POSITIONS[i] = (Math.random() - 0.5) * 60;
}

const vertexShader = `
  uniform float uTime;
  uniform float uMorph;
  uniform vec3 uColor; 
  attribute vec3 aTarget;
  varying vec3 vColor;
  varying float vBlink;

  void main() {
    // Statik kilitlenme: Sadece morph geçişi
    vec3 targetPos = mix(position, aTarget, uMorph);
    
    // Nefes alma efekti (Pozisyonu bozmadan sadece ışıkla oynanıyor)
    vBlink = sin(uTime * 3.0 + aTarget.x * 0.5) * 0.5 + 0.5;

    vec4 mvPosition = modelViewMatrix * vec4(targetPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = (10.0 / -mvPosition.z);
    vColor = uColor;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vBlink;
  void main() {
    // Yaşayan veri dokusu: Hafif parıldama
    vec3 finalColor = vColor * (0.6 + vBlink * 0.4);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const MorphingParticles = ({ activeTab }: { activeTab: string }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const morphValue = useRef({ val: 0 });

  const themeColors = useMemo(() => ({
    green: new THREE.Color('#00FF41'),
    blue: new THREE.Color('#00FFD4')
  }), []);

  const targets = useMemo(() => {
    const textMap: Record<string, string> = {
      'ANASAYFA': 'VOLKAN OZKAN',
      'PROJELERIM': 'ENVANTER',
      'ILETISIM': 'BAGLANTI'
    };
    if (activeTab === 'HAKKIMDA') return generateArchitectIcon(PARTICLE_COUNT);
    return generateTextPositions(textMap[activeTab] || activeTab, PARTICLE_COUNT);
  }, [activeTab]);

  useEffect(() => {
    morphValue.current.val = 0;
    gsap.to(morphValue.current, { 
      val: 1, duration: 0.7, ease: "power4.out",
      onUpdate: () => { 
        if(materialRef.current) materialRef.current.uniforms.uMorph.value = morphValue.current.val; 
      }
    });
  }, [activeTab]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      const targetColor = activeTab === 'ANASAYFA' ? themeColors.blue : themeColors.green;
      materialRef.current.uniforms.uColor.value.lerp(targetColor, 0.1);
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute 
          attach="attributes-position" 
          count={PARTICLE_COUNT} 
          array={INITIAL_POSITIONS} 
          itemSize={3} 
          args={[INITIAL_POSITIONS, 3]} 
        />
        <bufferAttribute 
          attach="attributes-aTarget" 
          count={PARTICLE_COUNT} 
          array={targets} 
          itemSize={3} 
          args={[targets, 3]} 
        />
      </bufferGeometry>
      <shaderMaterial 
        ref={materialRef} 
        vertexShader={vertexShader} 
        fragmentShader={fragmentShader} 
        uniforms={{ 
          uTime: {value:0}, 
          uMorph: {value:0}, 
          uColor: {value: new THREE.Color('#00FF41')} 
        }} 
        transparent 
        depthWrite={false} 
      />
    </points>
  );
};