'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ATMOSPHERE_RADIUS, GLOBE_RADIUS } from '@/lib/constants';
import { useTerraStore } from '@/store';

// Vertex shader for atmosphere glow
const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fragment shader for Fresnel effect
const fragmentShader = `
  uniform vec3 glowColor;
  uniform float intensity;
  uniform float power;
  
  varying vec3 vNormal;
  varying vec3 vPosition;
  
  void main() {
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - abs(dot(viewDirection, vNormal)), power);
    vec3 atmosphere = glowColor * fresnel * intensity;
    gl_FragColor = vec4(atmosphere, fresnel * 0.8);
  }
`;

export default function Atmosphere() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const qualityLevel = useTerraStore(s => s.qualityLevel);
  
  const uniforms = useMemo(() => ({
    glowColor: { value: new THREE.Color('#88ccff') },
    intensity: { value: 1.2 },
    power: { value: 3.0 },
  }), []);

  // Reduce intensity for lower quality
  const intensity = qualityLevel === 'low' ? 0.8 : 1.2;

  return (
    <mesh>
      <sphereGeometry args={[ATMOSPHERE_RADIUS, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          ...uniforms,
          intensity: { value: intensity },
        }}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
