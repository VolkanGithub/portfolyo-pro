/**
 * IMPLEMENTATION: Type-Safe Particle Renderer
 * WHERE: src/components/ParticleRenderer.tsx
 * HOW: Fixed bufferAttribute args for TypeScript compliance. [cite: 2026-01-04]
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Props {
  computeTexture: THREE.Texture;
}

export const ParticleRenderer = ({ computeTexture }: Props) => {
  const pointsRef = useRef<THREE.Points>(null);
  const size = 128;
  const count = size * size;

  const particles = useMemo(() => {
    const references = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const x = (i % size) / size;
      const y = Math.floor(i / size) / size;
      references[i * 2] = x;
      references[i * 2 + 1] = y;
    }
    return references;
  }, [count, size]);

  const uniforms = useMemo(() => ({
    uPositions: { value: computeTexture },
    uTime: { value: 0 },
    uPointSize: { value: 1.5 }
  }), [computeTexture]);

  useFrame((state) => {
    if (pointsRef.current) {
      const mat = pointsRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uPositions.value = computeTexture;
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        {/* FIX: 'args' kullanımı zorunludur. [array, itemSize] formatında olmalı. [cite: 2026-01-04] */}
        <bufferAttribute
          attach="attributes-reference"
          args={[particles, 2]}
        />
      </bufferGeometry>
      <shaderMaterial
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          uniform sampler2D uPositions;
          uniform float uTime;
          uniform float uPointSize;
          attribute vec2 reference;
          varying vec3 vColor;

          void main() {
            vec4 pos = texture2D(uPositions, reference);
            vec4 mvPosition = modelViewMatrix * vec4(pos.xyz, 1.0);
            gl_PointSize = uPointSize * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
            vColor = vec3(0.0, 1.0, 0.25) + (pos.xyz * 0.05);
          }
        `}
        fragmentShader={`
          varying vec3 vColor;
          void main() {
            float dist = distance(gl_PointCoord, vec2(0.5));
            if (dist > 0.5) discard;
            float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
            gl_FragColor = vec4(vColor, alpha * 0.8);
          }
        `}
      />
    </points>
  );
};