'use client';

import { motion } from 'framer-motion';
import { Sun, RotateCcw } from 'lucide-react';
import { useTerraStore } from '@/store';
import { DEFAULT_SUN_POSITION } from '@/lib/constants';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function SunControlPanel() {
  const sunPosition = useTerraStore(s => s.sunPosition);
  const setSunPosition = useTerraStore(s => s.setSunPosition);

  // Calculate angles from position
  const azimuth = Math.atan2(sunPosition[2], sunPosition[0]) * (180 / Math.PI);
  const elevation = Math.asin(sunPosition[1] / Math.sqrt(
    sunPosition[0] ** 2 + sunPosition[1] ** 2 + sunPosition[2] ** 2
  )) * (180 / Math.PI);

  const handleAzimuthChange = (value: number[]) => {
    const angle = value[0] * (Math.PI / 180);
    const distance = Math.sqrt(sunPosition[0] ** 2 + sunPosition[2] ** 2);
    setSunPosition([
      Math.cos(angle) * distance,
      sunPosition[1],
      Math.sin(angle) * distance
    ]);
  };

  const handleElevationChange = (value: number[]) => {
    const angle = value[0] * (Math.PI / 180);
    const horizontalDist = Math.sqrt(sunPosition[0] ** 2 + sunPosition[2] ** 2);
    const totalDist = Math.sqrt(horizontalDist ** 2 + sunPosition[1] ** 2);
    setSunPosition([
      Math.cos(Math.atan2(sunPosition[2], sunPosition[0])) * Math.cos(angle) * totalDist,
      Math.sin(angle) * totalDist,
      Math.sin(Math.atan2(sunPosition[2], sunPosition[0])) * Math.cos(angle) * totalDist
    ]);
  };

  const resetSun = () => {
    setSunPosition(DEFAULT_SUN_POSITION);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-black/40 backdrop-blur-md rounded-lg p-4 text-white border border-white/10 w-64"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-yellow-400" />
          <span className="text-sm font-medium">Sun Position</span>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={resetSun}
          className="h-6 w-6 p-0 hover:bg-white/10"
        >
          <RotateCcw className="w-3 h-3" />
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">Azimuth</span>
            <span className="text-xs font-medium text-yellow-400">
              {azimuth.toFixed(0)}°
            </span>
          </div>
          <Slider
            value={[azimuth]}
            onValueChange={handleAzimuthChange}
            min={-180}
            max={180}
            step={5}
            className="w-full"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">Elevation</span>
            <span className="text-xs font-medium text-yellow-400">
              {elevation.toFixed(0)}°
            </span>
          </div>
          <Slider
            value={[elevation]}
            onValueChange={handleElevationChange}
            min={-90}
            max={90}
            step={5}
            className="w-full"
          />
        </div>
      </div>

      {/* Quick presets */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="text-xs text-gray-400 mb-2">Presets</div>
        <div className="grid grid-cols-3 gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSunPosition([5, 3, 5])}
            className="bg-white/5 border-white/20 hover:bg-white/10 text-xs"
          >
            Morning
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSunPosition([0, 6, 0])}
            className="bg-white/5 border-white/20 hover:bg-white/10 text-xs"
          >
            Noon
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSunPosition([-5, 1, 5])}
            className="bg-white/5 border-white/20 hover:bg-white/10 text-xs"
          >
            Sunset
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
