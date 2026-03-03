'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Clock, Calendar, TrendingUp, MapPin, Navigation, Plus, Share2, Heart } from 'lucide-react';
import { useTerraStore } from '@/store';
import { categoryColors, seasonColors } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

export default function POIPanel() {
  const selectedPOI = useTerraStore(s => s.selectedPOI);
  const selectPOI = useTerraStore(s => s.selectPOI);
  const flyToPOI = useTerraStore(s => s.flyToPOI);
  const addToItinerary = useTerraStore(s => s.addToItinerary);
  const itinerary = useTerraStore(s => s.itinerary);
  const { toast } = useToast();

  if (!selectedPOI) return null;

  const categoryStyle = categoryColors[selectedPOI.category] || categoryColors.city;

  const handleAddToItinerary = () => {
    const targetDay = itinerary.length > 0 ? itinerary[0].day : 1;
    addToItinerary(selectedPOI.id, targetDay);
    toast({
      title: "已添加到行程",
      description: `${selectedPOI.name} 已添加到第${targetDay}天`,
      duration: 2000,
    });
  };

  const handleShare = async () => {
    const text = `${selectedPOI.name} (${selectedPOI.nameEn})\n${selectedPOI.summary}\n📍 ${selectedPOI.lat.toFixed(4)}°, ${selectedPOI.lng.toFixed(4)}°`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: selectedPOI.name,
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
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 300 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 300 }}
        className="fixed right-4 top-4 bottom-4 w-96 bg-black/60 backdrop-blur-lg rounded-xl border border-white/10 overflow-hidden flex flex-col z-50 pointer-events-auto"
      >
        {/* Header image */}
        <div className="relative h-48 shrink-0">
          <img
            src={selectedPOI.image}
            alt={selectedPOI.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"%3E%3Crect fill="%23333" width="400" height="200"/%3E%3Ctext fill="%23666" font-family="sans-serif" font-size="20" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage unavailable%3C/text%3E%3C/svg%3E';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          {/* Close button */}
          <button
            onClick={() => selectPOI(null)}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/50 rounded-full hover:bg-black/70 transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>

          {/* Category & Rating */}
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
            <span className={cn('px-3 py-1 rounded-full text-sm font-medium', categoryStyle.bg, categoryStyle.text)}>
              {selectedPOI.category}
            </span>
            <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded-full">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-white font-medium">{selectedPOI.rating}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Title */}
          <div className="mb-4">
            <h2 className="text-xl font-bold text-white mb-1">{selectedPOI.name}</h2>
            <p className="text-gray-400">{selectedPOI.nameEn}</p>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-4">
            <MapPin className="w-4 h-4" />
            <span>{selectedPOI.country}, {selectedPOI.continent}</span>
          </div>

          {/* Description */}
          <p className="text-gray-300 text-sm leading-relaxed mb-6">
            {selectedPOI.description}
          </p>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white/5 rounded-lg p-3">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                <Clock className="w-3 h-3" />
                <span>Duration</span>
              </div>
              <div className="text-white font-medium">{selectedPOI.duration}</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                <Calendar className="w-3 h-3" />
                <span>Best Season</span>
              </div>
              <div className="flex gap-1">
                {selectedPOI.bestSeason.map((season) => (
                  <span key={season} className={cn('text-sm font-medium', seasonColors[season])}>
                    {season.slice(0, 3)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Popularity */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Popularity
              </span>
              <span className="text-cyan-400 font-medium">{selectedPOI.popularity}%</span>
            </div>
            <Progress value={selectedPOI.popularity} className="h-2" />
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-6">
            {selectedPOI.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-white/5 rounded-full text-sm text-gray-300"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Coordinates */}
          <div className="bg-white/5 rounded-lg p-3 mb-4">
            <div className="text-xs text-gray-400 mb-1">Coordinates</div>
            <div className="font-mono text-sm text-white">
              {selectedPOI.lat.toFixed(4)}°, {selectedPOI.lng.toFixed(4)}°
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-white/10 shrink-0">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAddToItinerary}
              className="flex-1 bg-cyan-600 hover:bg-cyan-700 rounded-md text-sm font-medium text-white px-4 py-2 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add to Itinerary
            </button>
            <button
              type="button"
              variant="outline"
              onClick={handleShare}
              className="bg-white/5 border border-white/20 hover:bg-white/10 rounded-md text-sm font-medium text-white px-3 py-2 flex items-center justify-center"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
