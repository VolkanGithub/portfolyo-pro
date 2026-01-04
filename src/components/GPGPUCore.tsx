import { useMemo, useRef } from 'react';
import { useFrame, createPortal } from '@react-three/fiber';
import * as THREE from 'three';

const SIZE = 128; // 16,384 Parçacık

// React Purity: Render dışı veri üretimi [cite: 2026-01-04]
const getInitialData = (size: number) => {
  const count = size * size * 4;
  const arr = new Float32Array(count);
  for (let i = 0; i < count; i += 4) {
    // Parçacıkları daha geniş bir alana yayıyoruz
    const r = Math.random() * 10 + 2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    
    arr[i] = r * Math.sin(phi) * Math.cos(theta);     // X
    arr[i + 1] = r * Math.sin(phi) * Math.sin(theta); // Y
    arr[i + 2] = r * Math.cos(phi);                   // Z
    arr[i + 3] = 1.0; 
  }
  return arr;
};

const INITIAL_POSITIONS = getInitialData(SIZE);

interface Props {
  outRenderTarget: THREE.WebGLRenderTarget;
  mouse: React.MutableRefObject<THREE.Vector3>; // ARTIK 3D VECTOR [cite: 2026-01-04]
}

export const GPGPUCore = ({ outRenderTarget, mouse }: Props) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const initialTexture = useMemo(() => {
    const tex = new THREE.DataTexture(INITIAL_POSITIONS, SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const scene = useMemo(() => new THREE.Scene(), []);
  const camera = useMemo(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), []);

  useFrame((state) => {
    const { gl, clock } = state;
    
    gl.setRenderTarget(outRenderTarget);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = clock.elapsedTime;
      // Mouse pozisyonunu Shader'a gönderiyoruz
      material.uniforms.uMouse.value.lerp(mouse.current, 0.1);
    }
  });

  return createPortal(
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={{
          uTime: { value: 0 },
          uPositions: { value: initialTexture },
          uMouse: { value: new THREE.Vector3(1000, 1000, 1000) }, // Başlangıçta çok uzakta
        }}
        vertexShader={`
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform sampler2D uPositions;
          uniform vec3 uMouse;
          varying vec2 vUv;

          void main() {
            vec4 pos = texture2D(uPositions, vUv);
            vec3 originalPos = pos.xyz;
            
            // 3D TOUCH PHYSICS: Artık Z ekseninde de kontrol ediyoruz [cite: 2026-01-04]
            float dist = distance(pos.xyz, uMouse);
            
            // Etki alanı (Radius) ve Güç
            float radius = 4.0;
            float force = 2.0;

            if (dist < radius) {
                vec3 dir = normalize(pos.xyz - uMouse);
                // Patlama Efekti: Ne kadar yakınsa o kadar sert it
                pos.xyz += dir * force * (1.0 - dist / radius);
            }

            // ELASTIC RETURN: Eski yerine süzülerek dönme
            pos.xyz = mix(pos.xyz, originalPos + vec3(
                sin(uTime * 0.5 + pos.y) * 0.2, 
                cos(uTime * 0.3 + pos.x) * 0.2, 
                sin(uTime * 0.2) * 0.1
            ), 0.03);

            gl_FragColor = vec4(pos.xyz, 1.0);
          }
        `}
      />
    </mesh>,
    scene
  );
};