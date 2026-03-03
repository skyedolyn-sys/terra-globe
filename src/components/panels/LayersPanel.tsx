'use client';

import { motion } from 'framer-motion';
import { Layers, Eye, EyeOff, Sun, Cloud, Grid, MapPin, Moon } from 'lucide-react';
import { useTerraStore } from '@/store';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';

const layerConfig = [
  { key: 'poi' as const, label: 'POI Markers', icon: MapPin },
  { key: 'graticule' as const, label: 'Graticule', icon: Grid },
  { key: 'clouds' as const, label: 'Clouds', icon: Cloud },
  { key: 'atmosphere' as const, label: 'Atmosphere', icon: Sun },
  { key: 'nightLights' as const, label: 'Night Lights', icon: Moon },
];

export default function LayersPanel() {
  const layers = useTerraStore(s => s.layers);
  const toggleLayer = useTerraStore(s => s.toggleLayer);
  const graticuleDensity = useTerraStore(s => s.graticuleDensity);
  const setGraticuleDensity = useTerraStore(s => s.setGraticuleDensity);
  const qualityLevel = useTerraStore(s => s.qualityLevel);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-black/40 backdrop-blur-md rounded-lg p-4 text-white border border-white/10 w-64"
    >
      <div className="flex items-center gap-2 mb-3">
        <Layers className="w-4 h-4 text-cyan-400" />
        <span className="text-sm font-medium">Layers</span>
      </div>

      <div className="space-y-2">
        {layerConfig.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => toggleLayer(key)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
              layers[key]
                ? 'bg-cyan-500/20 border border-cyan-500/30'
                : 'bg-white/5 border border-transparent hover:bg-white/10'
            )}
          >
            <Icon className={cn('w-4 h-4', layers[key] ? 'text-cyan-400' : 'text-gray-400')} />
            <span className={cn('flex-1 text-left text-sm', layers[key] ? 'text-white' : 'text-gray-400')}>
              {label}
            </span>
            {layers[key] ? (
              <Eye className="w-4 h-4 text-cyan-400" />
            ) : (
              <EyeOff className="w-4 h-4 text-gray-500" />
            )}
          </button>
        ))}
      </div>

      {/* Graticule density */}
      {layers.graticule && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 pt-4 border-t border-white/10"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400">Graticule Density</span>
            <span className="text-xs font-medium text-cyan-400">{graticuleDensity}</span>
          </div>
          <Slider
            value={[graticuleDensity]}
            onValueChange={([value]) => setGraticuleDensity(value)}
            min={1}
            max={18}
            step={1}
            className="w-full"
          />
        </motion.div>
      )}

      {/* Quality indicator */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">Quality Level</span>
          <span className={cn(
            'font-medium',
            qualityLevel === 'high' && 'text-green-400',
            qualityLevel === 'medium' && 'text-yellow-400',
            qualityLevel === 'low' && 'text-red-400'
          )}>
            {qualityLevel.charAt(0).toUpperCase() + qualityLevel.slice(1)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
