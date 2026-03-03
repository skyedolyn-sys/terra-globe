'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Plus, Trash2, Download, Upload, Share2, ChevronDown, ChevronUp, GripVertical, X } from 'lucide-react';
import { useTerraStore } from '@/store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ItineraryPanel() {
  const itinerary = useTerraStore(s => s.itinerary);
  const itineraryName = useTerraStore(s => s.itineraryName);
  const pois = useTerraStore(s => s.pois);
  const setItineraryName = useTerraStore(s => s.setItineraryName);
  const addItineraryDay = useTerraStore(s => s.addItineraryDay);
  const removeItineraryDay = useTerraStore(s => s.removeItineraryDay);
  const removeFromItinerary = useTerraStore(s => s.removeFromItinerary);
  const clearItinerary = useTerraStore(s => s.clearItinerary);
  const exportItinerary = useTerraStore(s => s.exportItinerary);
  const importItinerary = useTerraStore(s => s.importItinerary);
  const flyToPOI = useTerraStore(s => s.flyToPOI);

  const [isExpanded, setIsExpanded] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(itineraryName);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importJson, setImportJson] = useState('');

  // Get POI details by ID
  const getPOI = (id: string) => pois.find(p => p.id === id);

  // Count total items
  const totalItems = itinerary.reduce((sum, day) => sum + day.items.length, 0);

  const handleExport = () => {
    const json = exportItinerary();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${itineraryName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (importItinerary(importJson)) {
      setImportDialogOpen(false);
      setImportJson('');
    }
  };

  const handleShare = async () => {
    const text = itinerary.map(day => {
      const items = day.items.map(item => {
        const poi = getPOI(item.poiId);
        return poi ? `  - ${poi.name}` : '';
      }).filter(Boolean).join('\n');
      return `Day ${day.day}:\n${items}`;
    }).join('\n\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: itineraryName,
          text: `${itineraryName}\n\n${text}`,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(`${itineraryName}\n\n${text}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-black/40 backdrop-blur-md rounded-lg border border-white/10 overflow-hidden w-80"
    >
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-medium text-white">Itinerary</span>
          {totalItems > 0 && (
            <span className="px-2 py-0.5 bg-cyan-500/20 rounded-full text-xs text-cyan-400">
              {totalItems} items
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
            {/* Itinerary name */}
            <div className="px-4 pb-3">
              {editingName ? (
                <div className="flex gap-2">
                  <Input
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="bg-white/5 border-white/20"
                    autoFocus
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      setItineraryName(tempName);
                      setEditingName(false);
                    }}
                    className="bg-cyan-600 hover:bg-cyan-700"
                  >
                    Save
                  </Button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setTempName(itineraryName);
                    setEditingName(true);
                  }}
                  className="text-white font-medium hover:text-cyan-400 transition-colors"
                >
                  {itineraryName}
                </button>
              )}
            </div>

            {/* Days */}
            <ScrollArea className="max-h-80 px-4">
              <div className="space-y-4 pb-4">
                {itinerary.map((day) => (
                  <div key={day.day} className="bg-white/5 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-cyan-400">
                        Day {day.day}
                      </span>
                      <button
                        onClick={() => removeItineraryDay(day.day)}
                        className="text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {day.items.length === 0 ? (
                      <div className="text-xs text-gray-500 text-center py-2">
                        No attractions added
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {day.items
                          .filter((item, index, self) => 
                            index === self.findIndex(i => i.poiId === item.poiId)
                          )
                          .map((item, filteredIndex) => {
                          const poi = getPOI(item.poiId);
                          if (!poi) return null;

                          // Find original index for unique key
                          const originalIndex = day.items.findIndex(i => i.poiId === item.poiId);

                          return (
                            <div
                              key={`day${day.day}-${item.poiId}-orig${originalIndex}`}
                              className="flex items-center gap-2 p-2 bg-white/5 rounded group"
                            >
                              <span className="text-xs text-gray-500 w-4">
                                {filteredIndex + 1}.
                              </span>
                              <div
                                className="flex-1 text-sm text-white cursor-pointer hover:text-cyan-400"
                                onClick={() => flyToPOI(poi)}
                              >
                                {poi.name}
                              </div>
                              <button
                                onClick={() => removeFromItinerary(item.poiId, day.day)}
                                className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Actions */}
            <div className="p-4 border-t border-white/10 space-y-2">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addItineraryDay}
                  className="flex-1 bg-white/5 border-white/20 hover:bg-white/10"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Day
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearItinerary}
                  className="bg-white/5 border-white/20 hover:bg-white/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleExport}
                  className="flex-1 bg-white/5 border-white/20 hover:bg-white/10"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setImportDialogOpen(true)}
                  className="flex-1 bg-white/5 border-white/20 hover:bg-white/10"
                >
                  <Upload className="w-4 h-4 mr-1" />
                  Import
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleShare}
                  className="bg-white/5 border-white/20 hover:bg-white/10"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Import dialog */}
            {importDialogOpen && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-gray-900 rounded-lg p-4 w-96 border border-white/10">
                  <h3 className="text-white font-medium mb-3">Import Itinerary</h3>
                  <textarea
                    value={importJson}
                    onChange={(e) => setImportJson(e.target.value)}
                    placeholder="Paste JSON here..."
                    className="w-full h-40 bg-white/5 border border-white/20 rounded p-2 text-white text-sm font-mono"
                  />
                  <div className="flex gap-2 mt-3">
                    <Button
                      onClick={handleImport}
                      disabled={!importJson}
                      className="flex-1 bg-cyan-600 hover:bg-cyan-700"
                    >
                      Import
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setImportDialogOpen(false);
                        setImportJson('');
                      }}
                      className="flex-1 bg-white/5 border-white/20 hover:bg-white/10"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
