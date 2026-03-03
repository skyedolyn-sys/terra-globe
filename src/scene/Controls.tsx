'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLOBE_RADIUS, MIN_CAMERA_DISTANCE, MAX_CAMERA_DISTANCE } from '@/lib/constants';
import { vec3ToLatLng } from '@/lib/utils';
import { useTerraStore } from '@/store';

export default function Controls() {
  const { camera, gl } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const isDragging = useRef(false);
  const lastMousePosition = useRef({ x: 0, y: 0 });
  
  const setCurrentCoord = useTerraStore(s => s.setCurrentCoord);
  const targetCoord = useTerraStore(s => s.targetCoord);
  const isFlying = useTerraStore(s => s.isFlying);
  const setCameraDistance = useTerraStore(s => s.setCameraDistance);
  
  // Handle click for coordinate picking
  const handleClick = useCallback((event: MouseEvent) => {
    if (isDragging.current) return;
    
    const rect = gl.domElement.getBoundingClientRect();
    mouse.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.current.setFromCamera(mouse.current, camera);
    
    // Create invisible sphere for raycasting
    const sphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), GLOBE_RADIUS);
    const intersectPoint = new THREE.Vector3();
    
    if (raycaster.current.ray.intersectSphere(sphere, intersectPoint)) {
      const { lat, lng } = vec3ToLatLng(intersectPoint);
      setCurrentCoord({ lat, lng });
    }
  }, [camera, gl, setCurrentCoord]);
  
  // Handle double-click for fly-to
  const handleDoubleClick = useCallback((event: MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    mouse.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.current.setFromCamera(mouse.current, camera);
    
    const sphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), GLOBE_RADIUS);
    const intersectPoint = new THREE.Vector3();
    
    if (raycaster.current.ray.intersectSphere(sphere, intersectPoint)) {
      const { lat, lng } = vec3ToLatLng(intersectPoint);
      useTerraStore.getState().setTargetCoord({ lat, lng });
      useTerraStore.getState().setIsFlying(true);
    }
  }, [camera, gl]);
  
  // Track dragging
  const handleMouseDown = useCallback((event: MouseEvent) => {
    isDragging.current = false;
    lastMousePosition.current = { x: event.clientX, y: event.clientY };
  }, []);
  
  const handleMouseMove = useCallback((event: MouseEvent) => {
    const dx = event.clientX - lastMousePosition.current.x;
    const dy = event.clientY - lastMousePosition.current.y;
    
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      isDragging.current = true;
    }
  }, []);
  
  const handleMouseUp = useCallback(() => {
    setTimeout(() => {
      isDragging.current = false;
    }, 50);
  }, []);
  
  // Keyboard controls
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const rotationSpeed = 0.02;
    const zoomSpeed = 0.1;
    
    switch (event.key) {
      case 'ArrowLeft':
        camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationSpeed);
        break;
      case 'ArrowRight':
        camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -rotationSpeed);
        break;
      case 'ArrowUp':
        camera.position.applyAxisAngle(
          new THREE.Vector3().crossVectors(camera.position, new THREE.Vector3(0, 1, 0)).normalize(),
          rotationSpeed
        );
        break;
      case 'ArrowDown':
        camera.position.applyAxisAngle(
          new THREE.Vector3().crossVectors(camera.position, new THREE.Vector3(0, 1, 0)).normalize(),
          -rotationSpeed
        );
        break;
      case '+':
      case '=':
        {
          const distance = camera.position.length();
          if (distance > MIN_CAMERA_DISTANCE) {
            camera.position.multiplyScalar(1 - zoomSpeed);
            setCameraDistance(camera.position.length());
          }
        }
        break;
      case '-':
      case '_':
        {
          const distance = camera.position.length();
          if (distance < MAX_CAMERA_DISTANCE) {
            camera.position.multiplyScalar(1 + zoomSpeed);
            setCameraDistance(camera.position.length());
          }
        }
        break;
    }
    
    camera.lookAt(0, 0, 0);
  }, [camera, setCameraDistance]);
  
  // Update camera distance on zoom
  const handleWheel = useCallback(() => {
    setCameraDistance(camera.position.length());
  }, [camera, setCameraDistance]);
  
  useEffect(() => {
    const canvas = gl.domElement;
    
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('dblclick', handleDoubleClick);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel);
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('dblclick', handleDoubleClick);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gl, handleClick, handleDoubleClick, handleMouseDown, handleMouseMove, handleMouseUp, handleWheel, handleKeyDown]);
  
  return null;
}
