'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import TerraLayout from '@/components/terra/TerraLayout';
import { useTerraStore } from '@/store';
import { poiData } from '@/lib/data/poi';

// Dynamically import GlobeScene to avoid SSR issues with Three.js
const GlobeScene = dynamic(() => import('@/scene/GlobeScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#000510]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Loading TerraLive...</p>
      </div>
    </div>
  ),
});

export default function Home() {
  const setPOIs = useTerraStore(s => s.setPOIs);
  const pois = useTerraStore(s => s.pois);

  // Initialize POIs on mount
  useEffect(() => {
    if (pois.length === 0) {
      setPOIs(poiData);
    }
  }, [pois.length, setPOIs]);

  return (
    <main className="w-screen h-screen overflow-hidden bg-[#000510] relative">
      {/* 3D Globe Scene - with pointer-events-none to let clicks pass through */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <GlobeScene />
      </div>

      {/* UI Overlay - explicit z-index to ensure it's above canvas */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <TerraLayout />
      </div>
    </main>
  );
}
