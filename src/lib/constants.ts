// TerraLive - Shared Constants
// All modules must import from this file to prevent cross-module import errors

// Globe geometry constants
export const GLOBE_RADIUS = 1;             // Globe radius (Three.js units)
export const ATMOSPHERE_RADIUS = 1.15;     // Atmosphere radius
export const CLOUD_RADIUS = 1.02;          // Cloud layer radius
export const POI_OFFSET = 0.002;           // POI surface offset (avoid Z-fighting)

// Animation constants
export const FLY_DURATION = 1500;          // Fly-to animation duration in ms
export const ROTATION_SPEED = 0.005;       // Base rotation speed
export const ZOOM_SPEED = 0.5;             // Zoom speed multiplier
export const DAMPING_FACTOR = 0.05;        // Inertia damping factor

// Camera constraints
export const MIN_CAMERA_DISTANCE = 1.5;    // Minimum camera distance
export const MAX_CAMERA_DISTANCE = 5;      // Maximum camera distance
export const DEFAULT_CAMERA_DISTANCE = 2.5; // Default camera distance
export const POI_CAMERA_DISTANCE = 1.8;    // Camera distance when focusing on POI

// Performance thresholds
export const FPS_LOW_THRESHOLD = 30;       // Auto-downgrade threshold
export const FPS_HIGH_THRESHOLD = 55;      // Auto-upgrade threshold
export const FPS_CHECK_INTERVAL = 1000;    // FPS check interval in ms

// Quality configurations
export type QualityLevel = 'low' | 'medium' | 'high';

export const qualityConfig: Record<QualityLevel, {
  stars: number;
  clouds: boolean;
  anisotropy: number;
  pixelRatio: number;
}> = {
  low: {
    stars: 2000,
    clouds: false,
    anisotropy: 2,
    pixelRatio: 0.75,
  },
  medium: {
    stars: 5000,
    clouds: true,
    anisotropy: 8,
    pixelRatio: 1,
  },
  high: {
    stars: 10000,
    clouds: true,
    anisotropy: 16,
    pixelRatio: 1.5,
  },
};

// Layer visibility defaults
export const defaultLayerVisibility = {
  poi: true,
  graticule: false,
  clouds: true,
  atmosphere: true,
  nightLights: false,
};

// Graticule settings
export const GRATICULE_SEGMENTS = 36;      // Segments per graticule line
export const GRATICULE_DEFAULT_DENSITY = 5; // Default graticule density

// POI marker settings
export const POI_MARKER_SIZE = 0.015;      // Base POI marker size
export const POI_HOVER_SCALE = 1.5;        // Hover scale multiplier

// Sun/lighting positions
export const DEFAULT_SUN_POSITION: [number, number, number] = [5, 3, 5];

// Texture URLs
export const EARTH_TEXTURE_URL = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';
export const EARTH_NIGHT_URL = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-night.jpg';
export const EARTH_TOPOLOGY_URL = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';

// POI category colors
export const categoryColors: Record<string, { bg: string; text: string; marker: string }> = {
  nature: { bg: 'bg-green-500/20', text: 'text-green-400', marker: '#22c55e' },
  culture: { bg: 'bg-amber-500/20', text: 'text-amber-400', marker: '#f59e0b' },
  city: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', marker: '#06b6d4' },
  museum: { bg: 'bg-purple-500/20', text: 'text-purple-400', marker: '#a855f7' },
  family: { bg: 'bg-pink-500/20', text: 'text-pink-400', marker: '#ec4899' },
  hiking: { bg: 'bg-teal-500/20', text: 'text-teal-400', marker: '#14b8a6' },
  heritage: { bg: 'bg-orange-500/20', text: 'text-orange-400', marker: '#f97316' },
  adventure: { bg: 'bg-red-500/20', text: 'text-red-400', marker: '#ef4444' },
};

// Season colors
export const seasonColors: Record<string, string> = {
  Spring: 'text-pink-400',
  Summer: 'text-yellow-400',
  Autumn: 'text-orange-400',
  Winter: 'text-cyan-400',
};

// UI panel sizes
export const PANEL_WIDTH = 320;
export const PANEL_GAP = 16;

// Animation variants for Framer Motion
export const panelVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

export const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 },
};
