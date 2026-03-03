'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { GLOBE_RADIUS, POI_OFFSET } from '@/lib/constants';
import { useTerraStore } from '@/store';

export default function Graticule() {
  const graticuleDensity = useTerraStore(s => s.graticuleDensity);
  
  const lines = useMemo(() => {
    const result: { points: THREE.Vector3[]; key: string }[] = [];
    const radius = GLOBE_RADIUS + POI_OFFSET * 2;
    const segments = 64;
    
    // Latitude lines (horizontal)
    const latStep = 180 / (graticuleDensity * 2);
    for (let lat = -90 + latStep; lat < 90; lat += latStep) {
      const points: THREE.Vector3[] = [];
      const phi = (90 - lat) * (Math.PI / 180);
      
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * 2 * Math.PI;
        const x = -radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);
        points.push(new THREE.Vector3(x, y, z));
      }
      
      result.push({ points, key: `lat-${lat}` });
    }
    
    // Longitude lines (vertical)
    const lngStep = 360 / graticuleDensity;
    for (let lng = -180; lng < 180; lng += lngStep) {
      const points: THREE.Vector3[] = [];
      const theta = (lng + 180) * (Math.PI / 180);
      
      for (let i = 0; i <= segments; i++) {
        const phi = (i / segments) * Math.PI;
        const x = -radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);
        points.push(new THREE.Vector3(x, y, z));
      }
      
      result.push({ points, key: `lng-${lng}` });
    }
    
    return result;
  }, [graticuleDensity]);
  
  return (
    <group>
      {lines.map(({ points, key }) => (
        <Line
          key={key}
          points={points}
          color="#4a90d9"
          lineWidth={0.5}
          transparent
          opacity={0.3}
        />
      ))}
    </group>
  );
}
