'use client';

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useTerraStore } from '@/store';

export default function PerformanceMonitor() {
  const { gl } = useThree();
  const setPerformanceStats = useTerraStore(s => s.setPerformanceStats);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  
  useEffect(() => {
    let animationId: number;
    
    const measure = () => {
      frameCountRef.current++;
      const currentTime = performance.now();
      const elapsed = currentTime - lastTimeRef.current;
      
      if (elapsed >= 1000) {
        const fps = Math.round((frameCountRef.current * 1000) / elapsed);
        const frameTime = elapsed / frameCountRef.current;
        const info = gl.info;
        
        setPerformanceStats({
          fps,
          frameTime,
          drawCalls: info.render.calls,
          triangles: info.render.triangles,
        });
        
        frameCountRef.current = 0;
        lastTimeRef.current = currentTime;
      }
      
      animationId = requestAnimationFrame(measure);
    };
    
    animationId = requestAnimationFrame(measure);
    
    return () => cancelAnimationFrame(animationId);
  }, [gl, setPerformanceStats]);
  
  return null;
}
