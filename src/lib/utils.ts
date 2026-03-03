import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import * as THREE from 'three';
import { GLOBE_RADIUS, POI_OFFSET } from './constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Convert latitude/longitude to Three.js 3D coordinates */
export function latLngToVec3(lat: number, lng: number, radius: number = GLOBE_RADIUS + POI_OFFSET): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  
  return new THREE.Vector3(x, y, z);
}

/** Convert Three.js 3D coordinates to latitude/longitude */
export function vec3ToLatLng(point: THREE.Vector3): { lat: number; lng: number } {
  const normalized = point.clone().normalize();
  const lat = 90 - Math.acos(normalized.y) * (180 / Math.PI);
  const lng = ((270 + Math.atan2(normalized.x, normalized.z) * (180 / Math.PI)) % 360) - 180;
  return { lat, lng };
}

/** Convert decimal degrees to DMS (Degrees-Minutes-Seconds) format */
export function decimalToDMS(deg: number, isLat: boolean): string {
  const absolute = Math.abs(deg);
  const degrees = Math.floor(absolute);
  const minutesFloat = (absolute - degrees) * 60;
  const minutes = Math.floor(minutesFloat);
  const seconds = ((minutesFloat - minutes) * 60).toFixed(2);
  
  const direction = isLat 
    ? (deg >= 0 ? 'N' : 'S')
    : (deg >= 0 ? 'E' : 'W');
  
  return `${degrees}°${minutes}'${seconds}"${direction}`;
}

/** Format coordinates for display */
export function formatCoordinates(lat: number, lng: number): {
  decimal: string;
  dms: string;
} {
  return {
    decimal: `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
    dms: `${decimalToDMS(lat, true)}, ${decimalToDMS(lng, false)}`,
  };
}

/** Calculate distance between two points on globe (in km) */
export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Clamp a value between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Linear interpolation */
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/** Smooth step interpolation */
export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Easing function for fly-to animation */
export function easeInOutCubic(t: number): number {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Generate a random ID */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

/** Debounce function */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/** Throttle function */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/** Format duration string */
export function formatDuration(duration: string): string {
  return duration;
}

/** Get season from month */
export function getSeason(month: number): string {
  if (month >= 3 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  if (month >= 9 && month <= 11) return 'Autumn';
  return 'Winter';
}

/** Get current season */
export function getCurrentSeason(): string {
  return getSeason(new Date().getMonth() + 1);
}

/** Copy text to clipboard */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Share URL via Web Share API */
export async function shareUrl(url: string, title: string, text: string): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({ url, title, text });
      return true;
    } catch {
      return false;
    }
  }
  return copyToClipboard(url);
}

/** Encode state to URL */
export function encodeStateToUrl(state: Record<string, unknown>): string {
  const params = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      params.set(key, JSON.stringify(value));
    }
  });
  return params.toString();
}

/** Decode state from URL */
export function decodeStateFromUrl<T>(url: string): T | null {
  try {
    const params = new URLSearchParams(url.split('?')[1]);
    const state: Record<string, unknown> = {};
    params.forEach((value, key) => {
      try {
        state[key] = JSON.parse(value);
      } catch {
        state[key] = value;
      }
    });
    return state as T;
  } catch {
    return null;
  }
}
