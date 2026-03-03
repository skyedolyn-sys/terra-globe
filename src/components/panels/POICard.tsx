'use client';

import { motion } from 'framer-motion';
import { MapPin, Star, Clock, Calendar, TrendingUp, Plus, Navigation, Share2 } from 'lucide-react';
import type { POI } from '@/lib/data/poi';
import { categoryColors, seasonColors } from '@/lib/constants';
import { useTerraStore } from '@/store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface POICardProps {
  poi: POI;
  compact?: boolean;
  showActions?: boolean;
}

export default function POICard({ poi, compact = false, showActions = true }: POICardProps) {
  const flyToPOI = useTerraStore(s => s.flyToPOI);
  const addToItinerary = useTerraStore(s => s.addToItinerary);
  const itinerary = useTerraStore(s => s.itinerary);
  const { toast } = useToast();

  const categoryStyle = categoryColors[poi.category] || categoryColors.city;

  const handleAddToItinerary = () => {
    // Add to the first day by default, or create a new day if none exists
    const targetDay = itinerary.length > 0 ? itinerary[0].day : 1;
    addToItinerary(poi.id, targetDay);
    toast({
      title: "已添加到行程",
      description: `${poi.name} 已添加到第${targetDay}天`,
      duration: 2000,
    });
  };

  const handleShare = async () => {
    const text = `${poi.name} (${poi.nameEn})\n${poi.summary}\n📍 ${poi.lat.toFixed(4)}°, ${poi.lng.toFixed(4)}°`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: poi.name,
          text,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        'bg-black/40 backdrop-blur-md rounded-lg border border-white/10 overflow-hidden pointer-events-auto',
        compact ? 'p-3' : 'p-4'
      )}
    >
      {/* Image */}
      {!compact && (
        <div className="relative h-32 -mx-4 -mt-4 mb-3 overflow-hidden">
          <img
            src={poi.image}
            alt={poi.name}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"%3E%3Crect fill="%23333" width="400" height="200"/%3E%3Ctext fill="%23666" font-family="sans-serif" font-size="20" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage unavailable%3C/text%3E%3C/svg%3E';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-2 left-3 right-3 flex justify-between items-end">
            <span className={cn('px-2 py-0.5 rounded text-xs font-medium', categoryStyle.bg, categoryStyle.text)}>
              {poi.category}
            </span>
            <div className="flex items-center gap-1 text-yellow-400">
              <Star className="w-3 h-3 fill-current" />
              <span className="text-sm font-medium">{poi.rating}</span>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <h3 className="font-medium text-white text-sm">{poi.name}</h3>
          <p className="text-xs text-gray-400">{poi.nameEn}</p>
        </div>
        {compact && (
          <span className={cn('px-2 py-0.5 rounded text-xs font-medium shrink-0', categoryStyle.bg, categoryStyle.text)}>
            {poi.category}
          </span>
        )}
      </div>

      {/* Summary */}
      <p className="text-xs text-gray-300 mb-3 line-clamp-2">{poi.summary}</p>

      {/* Stats */}
      <div className={cn('grid gap-2 mb-3', compact ? 'grid-cols-2' : 'grid-cols-4')}>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{poi.duration}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <MapPin className="w-3 h-3" />
          <span>{poi.country}</span>
        </div>
        {!compact && (
          <>
            <div className="flex items-center gap-1 text-xs">
              <Calendar className="w-3 h-3 text-gray-400" />
              <span className={seasonColors[poi.bestSeason[0]] || 'text-gray-400'}>
                {poi.bestSeason[0]?.slice(0, 3)}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <TrendingUp className="w-3 h-3" />
              <span>{poi.popularity}%</span>
            </div>
          </>
        )}
      </div>

      {/* Popularity bar */}
      {!compact && (
        <div className="mb-3">
          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full transition-all"
              style={{ width: `${poi.popularity}%` }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      {showActions && (
        <div className="flex gap-2">
          <button
            type="button"
            style={{ pointerEvents: 'auto' }}
            onClick={(e) => {
              e.stopPropagation();
              flyToPOI(poi);
            }}
            className="flex-1 bg-white/5 border border-white/20 hover:bg-white/10 rounded-md text-sm font-medium text-white px-3 py-1.5 flex items-center justify-center gap-1 pointer-events-auto"
          >
            <Navigation className="w-3 h-3" />
            Locate
          </button>
          <button
            type="button"
            style={{ pointerEvents: 'auto' }}
            onClick={(e) => {
              e.stopPropagation();
              handleAddToItinerary();
            }}
            className="flex-1 bg-cyan-600 hover:bg-cyan-700 rounded-md text-sm font-medium text-white px-3 py-1.5 flex items-center justify-center gap-1 pointer-events-auto"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
          <button
            type="button"
            style={{ pointerEvents: 'auto' }}
            onClick={(e) => {
              e.stopPropagation();
              handleShare();
            }}
            className="bg-white/5 hover:bg-white/10 rounded-md text-sm font-medium text-white px-2 py-1.5 flex items-center justify-center pointer-events-auto"
          >
            <Share2 className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Tags */}
      {!compact && poi.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-white/10">
          {poi.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-white/5 rounded text-xs text-gray-400"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
