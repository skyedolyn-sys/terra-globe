'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useTerraStore } from '@/store';
import { categoryColors, seasonColors } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import POICard from './POICard';
import type { POICategory } from '@/lib/data/poi';

const categories: (POICategory | 'all')[] = ['all', 'nature', 'culture', 'city', 'museum', 'family', 'hiking', 'heritage', 'adventure'];
const seasons = ['all', 'Spring', 'Summer', 'Autumn', 'Winter'] as const;

export default function RecommendationPanel() {
  const pois = useTerraStore(s => s.pois);
  const categoryFilter = useTerraStore(s => s.categoryFilter);
  const setCategoryFilter = useTerraStore(s => s.setCategoryFilter);
  const seasonFilter = useTerraStore(s => s.seasonFilter);
  const setSeasonFilter = useTerraStore(s => s.setSeasonFilter);
  const searchQuery = useTerraStore(s => s.searchQuery);
  const setSearchQuery = useTerraStore(s => s.setSearchQuery);
  const currentCoord = useTerraStore(s => s.currentCoord);

  const [isExpanded, setIsExpanded] = useState(true);
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'distance'>('popularity');

  // Filter and sort POIs
  const filteredPOIs = useMemo(() => {
    let result = [...pois];

    // Category filter
    if (categoryFilter) {
      result = result.filter(poi => poi.category === categoryFilter);
    }

    // Season filter
    if (seasonFilter) {
      result = result.filter(poi => poi.bestSeason.includes(seasonFilter));
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(poi =>
        poi.name.toLowerCase().includes(query) ||
        poi.nameEn.toLowerCase().includes(query) ||
        poi.country.toLowerCase().includes(query) ||
        poi.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'popularity') return b.popularity - a.popularity;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'distance' && currentCoord) {
        const distA = Math.sqrt((a.lat - currentCoord.lat) ** 2 + (a.lng - currentCoord.lng) ** 2);
        const distB = Math.sqrt((b.lat - currentCoord.lat) ** 2 + (b.lng - currentCoord.lng) ** 2);
        return distA - distB;
      }
      return 0;
    });

    return result;
  }, [pois, categoryFilter, seasonFilter, searchQuery, sortBy, currentCoord]);

  const clearFilters = () => {
    setCategoryFilter(null);
    setSeasonFilter(null);
    setSearchQuery('');
  };

  const hasActiveFilters = categoryFilter || seasonFilter || searchQuery;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-black/40 backdrop-blur-md rounded-lg border border-white/10 overflow-hidden w-80 pointer-events-auto"
    >
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-medium text-white">Recommendations</span>
          {filteredPOIs.length > 0 && (
            <span className="px-2 py-0.5 bg-cyan-500/20 rounded-full text-xs text-cyan-400">
              {filteredPOIs.length}
            </span>
          )}
        </div>
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        )}
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Search */}
            <div className="px-4 pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search attractions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-white/5 border-white/20"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                )}
              </div>
            </div>

            {/* Category filters */}
            <div className="px-4 pb-3">
              <div className="text-xs text-gray-400 mb-2">Category</div>
              <div className="flex flex-wrap gap-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat === 'all' ? null : cat as POICategory)}
                    className={cn(
                      'px-2 py-1 rounded text-xs transition-colors',
                      (cat === 'all' ? !categoryFilter : categoryFilter === cat)
                        ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-transparent'
                    )}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Season filters */}
            <div className="px-4 pb-3">
              <div className="text-xs text-gray-400 mb-2">Best Season</div>
              <div className="flex flex-wrap gap-1">
                {seasons.map((season) => (
                  <button
                    key={season}
                    onClick={() => setSeasonFilter(season === 'all' ? null : season)}
                    className={cn(
                      'px-2 py-1 rounded text-xs transition-colors',
                      (season === 'all' ? !seasonFilter : seasonFilter === season)
                        ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-transparent'
                    )}
                  >
                    {season === 'all' ? 'All' : season}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort & Clear */}
            <div className="px-4 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="bg-white/5 border border-white/20 rounded px-2 py-1 text-xs text-white"
                >
                  <option value="popularity">Popularity</option>
                  <option value="rating">Rating</option>
                  {currentCoord && <option value="distance">Distance</option>}
                </select>
              </div>
              {hasActiveFilters && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={clearFilters}
                  className="h-6 text-xs text-gray-400 hover:text-white"
                >
                  Clear all
                </Button>
              )}
            </div>

            {/* POI list */}
            <div className="max-h-96 overflow-y-auto px-4 pb-4 space-y-3">
              {filteredPOIs.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  No attractions found
                </div>
              ) : (
                filteredPOIs.map((poi) => (
                  <POICard key={poi.id} poi={poi} compact />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
