'use client';

import { useRef, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { 
  GLOBE_RADIUS, 
  qualityConfig, 
  DEFAULT_CAMERA_DISTANCE,
  DEFAULT_SUN_POSITION,
} from '@/lib/constants';
import { useTerraStore } from '@/store';
import Atmosphere from './Atmosphere';
import Clouds from './Clouds';
import Graticule from './Graticule';
import POIMarkers from './POIMarkers';
import Controls from './Controls';
import PerformanceMonitor from './PerformanceMonitor';

// Texture URLs
const TEXTURE_URLS = {
  earth: 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg',
  night: 'https://unpkg.com/three-globe@2.31.0/example/img/earth-night.jpg',
  bump: 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png',
};

// Globe mesh component with textures
function GlobeMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const qualityLevel = useTerraStore(s => s.qualityLevel);
  const layers = useTerraStore(s => s.layers);
  const sunPosition = useTerraStore(s => s.sunPosition);
  const setGlobeRotation = useTerraStore(s => s.setGlobeRotation);
  const config = qualityConfig[qualityLevel];
  
  // Load textures
  const textures = useLoader(THREE.TextureLoader, Object.values(TEXTURE_URLS));
  const [earthTexture, nightTexture, bumpTexture] = textures;
  
  // Configure textures - this runs once when textures are loaded
  useEffect(() => {
    const anisotropy = Math.min(config.anisotropy, 16);
    textures.forEach(texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
    });
  }, [textures, config.anisotropy]);

  // Update globe rotation in store
  useFrame(() => {
    if (meshRef.current) {
      setGlobeRotation({
        x: meshRef.current.rotation.x,
        y: meshRef.current.rotation.y,
      });
    }
  });

  return (
    <group>
      {/* Main directional light - Bright sunlight */}
      <directionalLight 
        intensity={3.5} 
        color="#ffffff" 
        position={sunPosition} 
      />
      
      {/* Fill light - Backside fill */}
      <directionalLight 
        intensity={1.5} 
        color="#e6f0ff" 
        position={[-sunPosition[0], 0, -sunPosition[2]]} 
      />
      
      {/* Strong ambient light - Overall brightness */}
      <ambientLight intensity={0.4} color="#ffffff" />
      
      {/* Hemisphere light - Sky/ground color transition */}
      <hemisphereLight args={['#87ceeb', '#f5deb3', 0.6]} />

      {/* Earth sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial
          map={layers.nightLights ? nightTexture : earthTexture}
          bumpMap={bumpTexture}
          bumpScale={0.02}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
}

// Globe component with Suspense boundary
function Globe() {
  return (
    <Suspense fallback={null}>
      <GlobeMesh />
    </Suspense>
  );
}

// Camera controller
function CameraController() {
  const { camera } = useThree();
  const cameraRef = useRef(camera);
  cameraRef.current = camera;
  
  const storeCameraDistance = useTerraStore(s => s.cameraDistance);
  const storeIsFlying = useTerraStore(s => s.isFlying);
  const storeTargetCoord = useTerraStore(s => s.targetCoord);
  
  // Use refs to track animation state without triggering re-renders
  const isFlyingRef = useRef(storeIsFlying);
  const targetCoordRef = useRef(storeTargetCoord);
  const cameraDistanceRef = useRef(storeCameraDistance);
  
  // Update refs when store values change
  useEffect(() => {
    isFlyingRef.current = storeIsFlying;
  }, [storeIsFlying]);
  
  useEffect(() => {
    targetCoordRef.current = storeTargetCoord;
  }, [storeTargetCoord]);
  
  useEffect(() => {
    cameraDistanceRef.current = storeCameraDistance;
  }, [storeCameraDistance]);
  
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const animationRef = useRef<number | null>(null);

  // Handle fly-to animation - only trigger when isFlying becomes true
  useEffect(() => {
    // Only start animation if isFlying just became true
    if (!isFlyingRef.current) {
      return;
    }
    
    const targetCoord = targetCoordRef.current;
    const cameraDistance = cameraDistanceRef.current;
    
    if (!targetCoord || !controlsRef.current) {
      return;
    }

    // Cancel any existing animation
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    const phi = (90 - targetCoord.lat) * (Math.PI / 180);
    const theta = (targetCoord.lng + 180) * (Math.PI / 180);
    
    const targetPosition = new THREE.Vector3(
      -cameraDistance * Math.sin(phi) * Math.cos(theta),
      cameraDistance * Math.cos(phi),
      cameraDistance * Math.sin(phi) * Math.sin(theta)
    );

    // Animate camera to target
    const startPosition = cameraRef.current.position.clone();
    const duration = 1500;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic

      cameraRef.current.position.lerpVectors(startPosition, targetPosition, eased);
      cameraRef.current.lookAt(0, 0, 0);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        useTerraStore.getState().setIsFlying(false);
        animationRef.current = null;
      }
    };

    animate();
  }, [storeIsFlying]); // Only re-run when isFlying changes to true

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.05}
      rotateSpeed={0.5}
      zoomSpeed={0.5}
      minDistance={1.5}
      maxDistance={5}
      onChange={() => {
        // Update camera distance in store
        const distance = camera.position.length();
        useTerraStore.getState().setCameraDistance(distance);
      }}
    />
  );
}

// Starfield background
function Starfield() {
  const qualityLevel = useTerraStore(s => s.qualityLevel);
  const config = qualityConfig[qualityLevel];

  return (
    <Stars
      radius={100}
      depth={50}
      count={config.stars}
      factor={4}
      saturation={0}
      fade
      speed={0.5}
    />
  );
}

// Scene component
function Scene() {
  const qualityLevel = useTerraStore(s => s.qualityLevel);
  const layers = useTerraStore(s => s.layers);
  const config = qualityConfig[qualityLevel];

  return (
    <>
      <PerformanceMonitor />
      <CameraController />
      <Controls />
      <Starfield />
      
      <Globe />

      {layers.atmosphere && <Atmosphere />}
      {layers.clouds && config.clouds && (
        <Suspense fallback={null}>
          <Clouds />
        </Suspense>
      )}
      {layers.graticule && <Graticule />}
      {layers.poi && <POIMarkers />}
    </>
  );
}

// Main GlobeScene component
export default function GlobeScene() {
  const qualityLevel = useTerraStore(s => s.qualityLevel);
  const config = qualityConfig[qualityLevel];

  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas
        camera={{
          position: [0, 0, DEFAULT_CAMERA_DISTANCE],
          fov: 45,
          near: 0.1,
          far: 1000,
        }}
        gl={{
          antialias: qualityLevel !== 'low',
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
        }}
        dpr={config.pixelRatio}
        performance={{ min: 0.5 }}
      >
        <color attach="background" args={['#000510']} />
        <Scene />
      </Canvas>
    </div>
  );
}
