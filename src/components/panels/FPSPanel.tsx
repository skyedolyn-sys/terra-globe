'use client';

import { motion } from 'framer-motion';
import { Activity, Gauge, Layers, Triangle } from 'lucide-react';
import { useTerraStore } from '@/store';
import { qualityConfig, type QualityLevel } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function FPSPanel() {
  const performanceStats = useTerraStore(s => s.performanceStats);
  const qualityLevel = useTerraStore(s => s.qualityLevel);
  const autoQuality = useTerraStore(s => s.autoQuality);
  const setQualityLevel = useTerraStore(s => s.setQualityLevel);
  const setAutoQuality = useTerraStore(s => s.setAutoQuality);

  const getFPSColor = (fps: number) => {
    if (fps >= 55) return 'text-green-400';
    if (fps >= 30) return 'text-yellow-400';
    return 'text-red-400';
  };

  const qualityLevels: QualityLevel[] = ['low', 'medium', 'high'];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-black/40 backdrop-blur-md rounded-lg p-4 text-white border border-white/10"
    >
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-cyan-400" />
        <span className="text-sm font-medium">Performance</span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Gauge className="w-3 h-3 text-gray-400" />
          <div>
            <div className={cn('text-lg font-bold', getFPSColor(performanceStats.fps))}>
              {performanceStats.fps}
            </div>
            <div className="text-xs text-gray-400">FPS</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div>
            <div className="text-lg font-bold text-white">
              {performanceStats.frameTime.toFixed(1)}
            </div>
            <div className="text-xs text-gray-400">ms/frame</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Layers className="w-3 h-3 text-gray-400" />
          <div>
            <div className="text-sm font-medium text-white">
              {performanceStats.drawCalls}
            </div>
            <div className="text-xs text-gray-400">Draw calls</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Triangle className="w-3 h-3 text-gray-400" />
          <div>
            <div className="text-sm font-medium text-white">
              {(performanceStats.triangles / 1000).toFixed(1)}k
            </div>
            <div className="text-xs text-gray-400">Triangles</div>
          </div>
        </div>
      </div>

      {/* Quality selector */}
      <div className="border-t border-white/10 pt-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">Quality</span>
          <label className="flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={autoQuality}
              onChange={(e) => setAutoQuality(e.target.checked)}
              className="w-3 h-3 rounded"
            />
            <span className="text-gray-400">Auto</span>
          </label>
        </div>
        <div className="flex gap-1">
          {qualityLevels.map((level) => (
            <button
              key={level}
              onClick={() => !autoQuality && setQualityLevel(level)}
              disabled={autoQuality}
              className={cn(
                'flex-1 py-1 px-2 rounded text-xs font-medium transition-colors',
                qualityLevel === level
                  ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-transparent',
                autoQuality && 'cursor-not-allowed opacity-50'
              )}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
