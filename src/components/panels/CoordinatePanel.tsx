'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Copy, Bookmark, Navigation, Check } from 'lucide-react';
import { useTerraStore } from '@/store';
import { formatCoordinates, copyToClipboard, latLngToVec3 } from '@/lib/utils';
import { GLOBE_RADIUS, POI_OFFSET } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export default function CoordinatePanel() {
  const currentCoord = useTerraStore(s => s.currentCoord);
  const targetCoord = useTerraStore(s => s.targetCoord);
  const setTargetCoord = useTerraStore(s => s.setTargetCoord);
  const setIsFlying = useTerraStore(s => s.setIsFlying);
  const addBookmark = useTerraStore(s => s.addBookmark);
  const bookmarks = useTerraStore(s => s.bookmarks);
  
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [showBookmarkForm, setShowBookmarkForm] = useState(false);
  const [bookmarkName, setBookmarkName] = useState('');
  const [bookmarkTags, setBookmarkTags] = useState('');

  const handleCopy = async () => {
    if (currentCoord) {
      const formatted = formatCoordinates(currentCoord.lat, currentCoord.lng);
      const success = await copyToClipboard(`${formatted.decimal}\n${formatted.dms}`);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleFlyTo = () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      setTargetCoord({ lat, lng });
      setIsFlying(true);
    }
  };

  const handleAddBookmark = () => {
    if (currentCoord && bookmarkName) {
      addBookmark({
        id: Date.now().toString(),
        name: bookmarkName,
        lat: currentCoord.lat,
        lng: currentCoord.lng,
        tags: bookmarkTags.split(',').map(t => t.trim()).filter(Boolean),
        notes: '',
        createdAt: Date.now(),
      });
      setShowBookmarkForm(false);
      setBookmarkName('');
      setBookmarkTags('');
    }
  };

  const coordToDisplay = currentCoord || targetCoord;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-black/40 backdrop-blur-md rounded-lg p-4 text-white border border-white/10 w-72"
    >
      <div className="flex items-center gap-2 mb-3">
        <MapPin className="w-4 h-4 text-cyan-400" />
        <span className="text-sm font-medium">Coordinates</span>
      </div>

      {coordToDisplay ? (
        <>
          <div className="space-y-2 mb-4">
            <div className="bg-white/5 rounded p-2">
              <div className="text-xs text-gray-400 mb-1">Decimal</div>
              <div className="font-mono text-sm">
                {coordToDisplay.lat.toFixed(4)}°, {coordToDisplay.lng.toFixed(4)}°
              </div>
            </div>
            <div className="bg-white/5 rounded p-2">
              <div className="text-xs text-gray-400 mb-1">DMS</div>
              <div className="font-mono text-sm">
                {formatCoordinates(coordToDisplay.lat, coordToDisplay.lng).dms}
              </div>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <Button
              size="sm"
              variant="outline"
              onClick={handleCopy}
              className="flex-1 bg-white/5 border-white/20 hover:bg-white/10"
            >
              {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowBookmarkForm(!showBookmarkForm)}
              className="flex-1 bg-white/5 border-white/20 hover:bg-white/10"
            >
              <Bookmark className="w-4 h-4 mr-1" />
              Save
            </Button>
          </div>

          {showBookmarkForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-2 mb-4"
            >
              <Input
                placeholder="Bookmark name"
                value={bookmarkName}
                onChange={(e) => setBookmarkName(e.target.value)}
                className="bg-white/5 border-white/20"
              />
              <Input
                placeholder="Tags (comma separated)"
                value={bookmarkTags}
                onChange={(e) => setBookmarkTags(e.target.value)}
                className="bg-white/5 border-white/20"
              />
              <Button
                size="sm"
                onClick={handleAddBookmark}
                disabled={!bookmarkName}
                className="w-full bg-cyan-600 hover:bg-cyan-700"
              >
                Add Bookmark
              </Button>
            </motion.div>
          )}
        </>
      ) : (
        <div className="text-sm text-gray-400 mb-4">
          Click on the globe to pick coordinates
        </div>
      )}

      {/* Quick fly-to */}
      <div className="border-t border-white/10 pt-3">
        <div className="text-xs text-gray-400 mb-2">Quick Fly-To</div>
        <div className="flex gap-2">
          <Input
            placeholder="Lat"
            value={latInput}
            onChange={(e) => setLatInput(e.target.value)}
            className="bg-white/5 border-white/20 w-20"
            type="number"
            step="0.0001"
          />
          <Input
            placeholder="Lng"
            value={lngInput}
            onChange={(e) => setLngInput(e.target.value)}
            className="bg-white/5 border-white/20 w-20"
            type="number"
            step="0.0001"
          />
          <Button
            size="sm"
            onClick={handleFlyTo}
            className="bg-cyan-600 hover:bg-cyan-700"
          >
            <Navigation className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Bookmarks list */}
      {bookmarks.length > 0 && (
        <div className="border-t border-white/10 pt-3 mt-3">
          <div className="text-xs text-gray-400 mb-2">Bookmarks ({bookmarks.length})</div>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {bookmarks.map((bookmark) => (
              <button
                key={bookmark.id}
                onClick={() => {
                  setTargetCoord({ lat: bookmark.lat, lng: bookmark.lng });
                  setIsFlying(true);
                }}
                className="w-full text-left px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-sm transition-colors"
              >
                <div className="font-medium truncate">{bookmark.name}</div>
                <div className="text-xs text-gray-400">
                  {bookmark.lat.toFixed(2)}°, {bookmark.lng.toFixed(2)}°
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
