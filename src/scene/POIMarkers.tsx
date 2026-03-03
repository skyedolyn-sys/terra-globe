'use client';

import { useRef, useEffect, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { GLOBE_RADIUS, POI_OFFSET, categoryColors } from '@/lib/constants';
import { latLngToVec3 } from '@/lib/utils';
import { useTerraStore } from '@/store';
import { poiData, POI } from '@/lib/data/poi';
import type { POICategory } from '@/lib/data/poi';

// POI marker component
function POIMarker({ poi, onClick, isHovered, onHover }: { 
  poi: POI; 
  onClick: () => void;
  isHovered: boolean;
  onHover: (hover: boolean) => void;
}) {
  const markerRef = useRef<THREE.Mesh>(null);
  const [scale, setScale] = useState(1);
  
  const position = useMemo(() => {
    return latLngToVec3(poi.lat, poi.lng, GLOBE_RADIUS + POI_OFFSET);
  }, [poi.lat, poi.lng]);
  
  const color = useMemo(() => {
    return categoryColors[poi.category]?.marker || '#ffffff';
  }, [poi.category]);
  
  // Animate on hover
  useFrame(() => {
    const targetScale = isHovered ? 1.5 : 1;
    setScale(prev => THREE.MathUtils.lerp(prev, targetScale, 0.1));
    if (markerRef.current) {
      markerRef.current.scale.setScalar(scale);
    }
  });
  
  return (
    <group position={position}>
      {/* Marker sphere */}
      <mesh
        ref={markerRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.012, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} />
      </mesh>
      
      {/* Glow effect */}
      <mesh scale={1.5}>
        <sphereGeometry args={[0.012, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>
      
      {/* Label on hover */}
      {isHovered && (
        <Html
          position={[0, 0.03, 0]}
          center
          style={{
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <div className="bg-black/80 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm">
            {poi.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function POIMarkers() {
  const pois = useTerraStore(s => s.pois);
  const setPOIs = useTerraStore(s => s.setPOIs);
  const selectedPOI = useTerraStore(s => s.selectedPOI);
  const selectPOI = useTerraStore(s => s.selectPOI);
  const hoveredPOI = useTerraStore(s => s.hoveredPOI);
  const hoverPOI = useTerraStore(s => s.hoverPOI);
  const flyToPOI = useTerraStore(s => s.flyToPOI);
  const categoryFilter = useTerraStore(s => s.categoryFilter);
  const seasonFilter = useTerraStore(s => s.seasonFilter);
  const searchQuery = useTerraStore(s => s.searchQuery);
  
  // Initialize POIs
  useEffect(() => {
    if (pois.length === 0) {
      setPOIs(poiData);
    }
  }, [pois.length, setPOIs]);
  
  // Filter POIs
  const filteredPOIs = useMemo(() => {
    return pois.filter(poi => {
      if (categoryFilter && poi.category !== categoryFilter) return false;
      if (seasonFilter && !poi.bestSeason.includes(seasonFilter)) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          poi.name.toLowerCase().includes(query) ||
          poi.nameEn.toLowerCase().includes(query) ||
          poi.country.toLowerCase().includes(query) ||
          poi.tags.some(t => t.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [pois, categoryFilter, seasonFilter, searchQuery]);
  
  return (
    <group>
      {filteredPOIs.map(poi => (
        <POIMarker
          key={poi.id}
          poi={poi}
          onClick={() => flyToPOI(poi)}
          isHovered={hoveredPOI?.id === poi.id}
          onHover={(hover) => hoverPOI(hover ? poi : null)}
        />
      ))}
    </group>
  );
}
