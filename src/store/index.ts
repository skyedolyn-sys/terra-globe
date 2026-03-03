// TerraLive - Zustand Store
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { 
  QualityLevel, 
  qualityConfig, 
  defaultLayerVisibility,
  MIN_CAMERA_DISTANCE,
  MAX_CAMERA_DISTANCE,
  DEFAULT_CAMERA_DISTANCE,
} from '@/lib/constants';
import type { POI, POICategory, Season } from '@/lib/data/poi';

// Types
export interface Coordinate {
  lat: number;
  lng: number;
}

export interface Bookmark {
  id: string;
  name: string;
  lat: number;
  lng: number;
  tags: string[];
  notes: string;
  createdAt: number;
}

export interface ItineraryItem {
  poiId: string;
  order: number;
  notes?: string;
}

export interface ItineraryDay {
  day: number;
  items: ItineraryItem[];
}

export interface PerformanceStats {
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
}

export interface LayerVisibility {
  poi: boolean;
  graticule: boolean;
  clouds: boolean;
  atmosphere: boolean;
  nightLights: boolean;
}

// Store state interface
interface TerraState {
  // Globe state
  currentCoord: Coordinate | null;
  targetCoord: Coordinate | null;
  isFlying: boolean;
  cameraDistance: number;
  globeRotation: { x: number; y: number };

  // Quality state
  qualityLevel: QualityLevel;
  autoQuality: boolean;
  performanceStats: PerformanceStats;
  reduceMotion: boolean;

  // Layer state
  layers: LayerVisibility;
  graticuleDensity: number;

  // POI state
  pois: POI[];
  selectedPOI: POI | null;
  hoveredPOI: POI | null;
  categoryFilter: POICategory | null;
  seasonFilter: Season | null;
  searchQuery: string;

  // Bookmark state
  bookmarks: Bookmark[];

  // Itinerary state
  itinerary: ItineraryDay[];
  itineraryName: string;

  // Sun position
  sunPosition: [number, number, number];

  // Actions - Globe
  setCurrentCoord: (coord: Coordinate | null) => void;
  setTargetCoord: (coord: Coordinate | null) => void;
  setIsFlying: (flying: boolean) => void;
  setCameraDistance: (distance: number) => void;
  setGlobeRotation: (rotation: { x: number; y: number }) => void;

  // Actions - Quality
  setQualityLevel: (level: QualityLevel) => void;
  setAutoQuality: (auto: boolean) => void;
  setPerformanceStats: (stats: PerformanceStats) => void;
  setReduceMotion: (reduce: boolean) => void;

  // Actions - Layers
  toggleLayer: (layer: keyof LayerVisibility) => void;
  setLayerVisibility: (layer: keyof LayerVisibility, visible: boolean) => void;
  setGraticuleDensity: (density: number) => void;

  // Actions - POI
  setPOIs: (pois: POI[]) => void;
  selectPOI: (poi: POI | null) => void;
  hoverPOI: (poi: POI | null) => void;
  setCategoryFilter: (category: POICategory | null) => void;
  setSeasonFilter: (season: Season | null) => void;
  setSearchQuery: (query: string) => void;
  flyToPOI: (poi: POI) => void;

  // Actions - Bookmark
  addBookmark: (bookmark: Bookmark) => void;
  removeBookmark: (id: string) => void;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => void;

  // Actions - Itinerary
  setItineraryName: (name: string) => void;
  addItineraryDay: () => void;
  removeItineraryDay: (day: number) => void;
  addToItinerary: (poiId: string, day: number) => void;
  removeFromItinerary: (poiId: string, day: number) => void;
  reorderItineraryItem: (day: number, itemId: string, newOrder: number) => void;
  clearItinerary: () => void;
  exportItinerary: () => string;
  importItinerary: (json: string) => boolean;

  // Actions - Sun
  setSunPosition: (position: [number, number, number]) => void;
}

// Create store with subscribeWithSelector middleware
export const useTerraStore = create<TerraState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state - Globe
    currentCoord: null,
    targetCoord: null,
    isFlying: false,
    cameraDistance: DEFAULT_CAMERA_DISTANCE,
    globeRotation: { x: 0, y: 0 },

    // Initial state - Quality
    qualityLevel: 'medium',
    autoQuality: true,
    performanceStats: {
      fps: 60,
      frameTime: 16.67,
      drawCalls: 0,
      triangles: 0,
    },
    reduceMotion: false,

    // Initial state - Layers
    layers: { ...defaultLayerVisibility },
    graticuleDensity: 5,

    // Initial state - POI
    pois: [],
    selectedPOI: null,
    hoveredPOI: null,
    categoryFilter: null,
    seasonFilter: null,
    searchQuery: '',

    // Initial state - Bookmark
    bookmarks: [],

    // Initial state - Itinerary
    itinerary: [{ day: 1, items: [] }],
    itineraryName: 'My Trip',

    // Helper to deduplicate items in a day
    _deduplicateItems: (items: ItineraryItem[]) => {
      const seen = new Set<string>();
      return items.filter(item => {
        if (seen.has(item.poiId)) return false;
        seen.add(item.poiId);
        return true;
      });
    },

    // Initial state - Sun
    sunPosition: [5, 3, 5],

    // Actions - Globe
    setCurrentCoord: (coord) => set({ currentCoord: coord }),
    setTargetCoord: (coord) => set({ targetCoord: coord }),
    setIsFlying: (flying) => set({ isFlying: flying }),
    setCameraDistance: (distance) => set({ 
      cameraDistance: Math.max(MIN_CAMERA_DISTANCE, Math.min(MAX_CAMERA_DISTANCE, distance))
    }),
    setGlobeRotation: (rotation) => set({ globeRotation: rotation }),

    // Actions - Quality
    setQualityLevel: (level) => set({ qualityLevel: level }),
    setAutoQuality: (auto) => set({ autoQuality: auto }),
    setPerformanceStats: (stats) => {
      const prevStats = get().performanceStats;
      const autoQuality = get().autoQuality;
      
      set({ performanceStats: stats });

      // Auto quality adjustment
      if (autoQuality) {
        const currentLevel = get().qualityLevel;
        if (stats.fps < 30 && currentLevel !== 'low') {
          const levels: QualityLevel[] = ['high', 'medium', 'low'];
          const currentIndex = levels.indexOf(currentLevel);
          if (currentIndex < levels.length - 1) {
            set({ qualityLevel: levels[currentIndex + 1] });
          }
        } else if (stats.fps > 55 && currentLevel !== 'high') {
          const levels: QualityLevel[] = ['low', 'medium', 'high'];
          const currentIndex = levels.indexOf(currentLevel);
          if (currentIndex < levels.length - 1) {
            set({ qualityLevel: levels[currentIndex + 1] });
          }
        }
      }
    },
    setReduceMotion: (reduce) => set({ reduceMotion: reduce }),

    // Actions - Layers
    toggleLayer: (layer) => set((state) => ({
      layers: { ...state.layers, [layer]: !state.layers[layer] }
    })),
    setLayerVisibility: (layer, visible) => set((state) => ({
      layers: { ...state.layers, [layer]: visible }
    })),
    setGraticuleDensity: (density) => set({ graticuleDensity: density }),

    // Actions - POI
    setPOIs: (pois) => set({ pois }),
    selectPOI: (poi) => set({ selectedPOI: poi }),
    hoverPOI: (poi) => set({ hoveredPOI: poi }),
    setCategoryFilter: (category) => set({ categoryFilter: category }),
    setSeasonFilter: (season) => set({ seasonFilter: season }),
    setSearchQuery: (query) => set({ searchQuery: query }),
    flyToPOI: (poi) => {
      set({ 
        targetCoord: { lat: poi.lat, lng: poi.lng },
        isFlying: true,
        selectedPOI: poi,
      });
    },

    // Actions - Bookmark
    addBookmark: (bookmark) => set((state) => ({
      bookmarks: [...state.bookmarks, bookmark]
    })),
    removeBookmark: (id) => set((state) => ({
      bookmarks: state.bookmarks.filter(b => b.id !== id)
    })),
    updateBookmark: (id, updates) => set((state) => ({
      bookmarks: state.bookmarks.map(b => 
        b.id === id ? { ...b, ...updates } : b
      )
    })),

    // Actions - Itinerary
    setItineraryName: (name) => set({ itineraryName: name }),
    addItineraryDay: () => set((state) => {
      const maxDay = Math.max(...state.itinerary.map(d => d.day), 0);
      return {
        itinerary: [...state.itinerary, { day: maxDay + 1, items: [] }]
      };
    }),
    removeItineraryDay: (day) => set((state) => ({
      itinerary: state.itinerary.filter(d => d.day !== day)
    })),
    addToItinerary: (poiId, day) => set((state) => {
      const itinerary = state.itinerary.map(d => {
        if (d.day === day) {
          // Check if POI already exists in this day
          if (d.items.some(i => i.poiId === poiId)) {
            return d;
          }
          const maxOrder = Math.max(...d.items.map(i => i.order), 0);
          return {
            ...d,
            items: [...d.items, { poiId, order: maxOrder + 1 }]
          };
        }
        return d;
      });
      
      // Ensure day exists
      if (!itinerary.find(d => d.day === day)) {
        itinerary.push({ day, items: [{ poiId, order: 1 }] });
      }
      
      return { itinerary };
    }),
    removeFromItinerary: (poiId, day) => set((state) => ({
      itinerary: state.itinerary.map(d => 
        d.day === day 
          ? { ...d, items: d.items.filter(i => i.poiId !== poiId) }
          : d
      )
    })),
    reorderItineraryItem: (day, poiId, newOrder) => set((state) => ({
      itinerary: state.itinerary.map(d => {
        if (d.day === day) {
          const items = d.items.map(i => 
            i.poiId === poiId ? { ...i, order: newOrder } : i
          ).sort((a, b) => a.order - b.order);
          return { ...d, items };
        }
        return d;
      })
    })),
    clearItinerary: () => set({ 
      itinerary: [{ day: 1, items: [] }],
      itineraryName: 'My Trip'
    }),
    exportItinerary: () => {
      const state = get();
      return JSON.stringify({
        name: state.itineraryName,
        itinerary: state.itinerary,
        exportedAt: new Date().toISOString(),
      }, null, 2);
    },
    importItinerary: (json) => {
      try {
        const data = JSON.parse(json);
        if (data.itinerary && Array.isArray(data.itinerary)) {
          // Deduplicate items in each day
          const deduplicatedItinerary = data.itinerary.map((day: ItineraryDay) => ({
            ...day,
            items: (() => {
              const seen = new Set<string>();
              return day.items.filter(item => {
                if (seen.has(item.poiId)) return false;
                seen.add(item.poiId);
                return true;
              });
            })()
          }));
          set({
            itineraryName: data.name || 'Imported Trip',
            itinerary: deduplicatedItinerary,
          });
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },

    // Actions - Sun
    setSunPosition: (position) => set({ sunPosition: position }),
  }))
);

// Selector hooks for performance
export const useGlobeState = () => useTerraStore(state => ({
  currentCoord: state.currentCoord,
  targetCoord: state.targetCoord,
  isFlying: state.isFlying,
  cameraDistance: state.cameraDistance,
  globeRotation: state.globeRotation,
}));

export const useQualityState = () => useTerraStore(state => ({
  qualityLevel: state.qualityLevel,
  autoQuality: state.autoQuality,
  performanceStats: state.performanceStats,
  reduceMotion: state.reduceMotion,
}));

export const useLayerState = () => useTerraStore(state => ({
  layers: state.layers,
  graticuleDensity: state.graticuleDensity,
}));

export const usePOIState = () => useTerraStore(state => ({
  pois: state.pois,
  selectedPOI: state.selectedPOI,
  hoveredPOI: state.hoveredPOI,
  categoryFilter: state.categoryFilter,
  seasonFilter: state.seasonFilter,
  searchQuery: state.searchQuery,
}));

export const useFilteredPOIs = () => {
  const { pois, categoryFilter, seasonFilter, searchQuery } = usePOIState();
  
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
};

export const useBookmarkState = () => useTerraStore(state => ({
  bookmarks: state.bookmarks,
}));

export const useItineraryState = () => useTerraStore(state => ({
  itinerary: state.itinerary,
  itineraryName: state.itineraryName,
}));
