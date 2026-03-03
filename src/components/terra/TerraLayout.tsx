'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import FPSPanel from '@/components/panels/FPSPanel';
import CoordinatePanel from '@/components/panels/CoordinatePanel';
import LayersPanel from '@/components/panels/LayersPanel';
import SunControlPanel from '@/components/panels/SunControlPanel';
import RecommendationPanel from '@/components/panels/RecommendationPanel';
import ItineraryPanel from '@/components/panels/ItineraryPanel';
import POIPanel from '@/components/panels/POIPanel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type PanelKey = 'fps' | 'coordinates' | 'layers' | 'sun' | 'recommendations' | 'itinerary';

const panelConfig: { key: PanelKey; label: string; side: 'left' | 'right' }[] = [
  { key: 'fps', label: 'Performance', side: 'left' },
  { key: 'coordinates', label: 'Coordinates', side: 'left' },
  { key: 'layers', label: 'Layers', side: 'left' },
  { key: 'sun', label: 'Sun', side: 'left' },
  { key: 'recommendations', label: 'Recommendations', side: 'right' },
  { key: 'itinerary', label: 'Itinerary', side: 'right' },
];

export default function TerraLayout() {
  const [activePanels, setActivePanels] = useState<PanelKey[]>([
    'fps', 'coordinates', 'layers', 'recommendations', 'itinerary'
  ]);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check for mobile
  useEffect(() => {
    const checkMobile = () => {
      if (window.innerWidth < 768) {
        setLeftSidebarCollapsed(true);
        setRightSidebarCollapsed(true);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const togglePanel = (key: PanelKey) => {
    setActivePanels(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const leftPanels = panelConfig.filter(p => p.side === 'left' && activePanels.includes(p.key));
  const rightPanels = panelConfig.filter(p => p.side === 'right' && activePanels.includes(p.key));

  const renderPanel = (key: PanelKey) => {
    switch (key) {
      case 'fps':
        return <FPSPanel key={key} />;
      case 'coordinates':
        return <CoordinatePanel key={key} />;
      case 'layers':
        return <LayersPanel key={key} />;
      case 'sun':
        return <SunControlPanel key={key} />;
      case 'recommendations':
        return <RecommendationPanel key={key} />;
      case 'itinerary':
        return <ItineraryPanel key={key} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 h-14 flex items-center justify-between px-4 pointer-events-auto z-40">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Globe className="w-6 h-6 text-cyan-400" />
            <h1 className="text-lg font-bold text-white hidden sm:block">
              TerraLive
            </h1>
          </div>
          <span className="text-xs text-gray-400 hidden md:block">
            Real-Scene Earth Learning & Travel
          </span>
        </div>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden bg-white/5"
        >
          <Menu className="w-5 h-5 text-white" />
        </Button>

        {/* Desktop panel toggles */}
        <div className="hidden md:flex items-center gap-1">
          {panelConfig.map(panel => (
            <Button
              key={panel.key}
              size="sm"
              variant="ghost"
              onClick={() => togglePanel(panel.key)}
              className={cn(
                'text-xs',
                activePanels.includes(panel.key)
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              )}
            >
              {panel.label}
            </Button>
          ))}
        </div>
      </header>

      {/* Left sidebar */}
      <div
        className={cn(
          'absolute left-4 top-20 bottom-4 flex flex-col gap-3 pointer-events-auto transition-all duration-300 overflow-y-auto z-20',
          leftSidebarCollapsed ? '-translate-x-[calc(100%+1rem)]' : 'translate-x-0'
        )}
        style={{ maxHeight: 'calc(100vh - 5rem)' }}
      >
        <AnimatePresence>
          {leftPanels.map((panel, index) => (
            <motion.div
              key={panel.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: index * 0.05 }}
            >
              {renderPanel(panel.key)}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Right sidebar */}
      <div
        className={cn(
          'absolute right-4 top-20 bottom-4 flex flex-col gap-3 pointer-events-auto transition-all duration-300 overflow-y-auto z-20',
          rightSidebarCollapsed ? 'translate-x-[calc(100%+1rem)]' : 'translate-x-0'
        )}
        style={{ maxHeight: 'calc(100vh - 5rem)' }}
      >
        <AnimatePresence>
          {rightPanels.map((panel, index) => (
            <motion.div
              key={panel.key}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
            >
              {renderPanel(panel.key)}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Sidebar collapse buttons */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
        className={cn(
          'absolute left-4 top-1/2 -translate-y-1/2 pointer-events-auto z-30 bg-black/40 backdrop-blur-sm rounded-full w-8 h-8 p-0 hidden md:flex items-center justify-center',
          leftSidebarCollapsed ? 'left-4' : 'left-[340px]'
        )}
      >
        {leftSidebarCollapsed ? (
          <ChevronRight className="w-4 h-4 text-white" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-white" />
        )}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
        className={cn(
          'absolute right-4 top-1/2 -translate-y-1/2 pointer-events-auto z-30 bg-black/40 backdrop-blur-sm rounded-full w-8 h-8 p-0 hidden md:flex items-center justify-center',
          rightSidebarCollapsed ? 'right-4' : 'right-[340px]'
        )}
      >
        {rightSidebarCollapsed ? (
          <ChevronLeft className="w-4 h-4 text-white" />
        ) : (
          <ChevronRight className="w-4 h-4 text-white" />
        )}
      </Button>

      {/* POI Detail Panel */}
      <POIPanel />

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 pointer-events-auto md:hidden"
          >
            <div className="absolute top-4 right-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-white/5"
              >
                <X className="w-5 h-5 text-white" />
              </Button>
            </div>

            <div className="p-4 pt-16 space-y-4 overflow-y-auto max-h-[90vh]">
              {panelConfig.map(panel => (
                <div key={panel.key}>
                  <Button
                    variant="ghost"
                    onClick={() => togglePanel(panel.key)}
                    className={cn(
                      'w-full justify-start',
                      activePanels.includes(panel.key)
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-white/5 text-gray-400'
                    )}
                  >
                    {panel.label}
                  </Button>
                  {activePanels.includes(panel.key) && (
                    <div className="mt-2">
                      {renderPanel(panel.key)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-sm rounded-full px-4 py-2 text-xs text-gray-400 flex items-center gap-2">
          <span>Click to pick coordinates</span>
          <span className="text-gray-600">•</span>
          <span>Double-click to fly</span>
          <span className="text-gray-600 hidden sm:inline">•</span>
          <span className="text-gray-600 hidden sm:inline">Arrow keys to rotate</span>
        </div>
      </div>
    </div>
  );
}
