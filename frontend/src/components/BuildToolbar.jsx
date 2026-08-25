import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Map, Hand } from 'lucide-react';

export default function BuildToolbar({
  activeCategory,
  setActiveCategory,
  selectedBuildingType,
  setSelectedBuildingType,
  isBulldozer,
  setIsBulldozer,
  isMoveTool,
  setIsMoveTool,
  buildGuideMode,
  setBuildGuideMode,
  buildingCategories,
  setSelectedPlacedBuilding,
  setSelectedParcel,
  setMovingBuilding,
  currentLevel = 1
}) {
  const categories = Object.keys(buildingCategories || {});

  const handleCategorySelect = (cat) => {
    setActiveCategory(activeCategory === cat ? null : cat);
    setSelectedBuildingType(null);
    setIsBulldozer(false);
    setSelectedPlacedBuilding(null);
    setSelectedParcel(null);
  };

  const toolClass = (isActive) => 
    `flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 ${isActive ? 'bg-[#2563EB]/20 text-[#2563EB] shadow-inner border border-[#2563EB]/50' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}`;

  return (
    <div className="absolute bottom-6 left-[280px] right-[300px] flex justify-center z-40 pointer-events-none">
      <div className="flex flex-col items-center gap-2 pointer-events-auto">
      {/* Secondary Building Tray */}
      <AnimatePresence>
        {activeCategory && activeCategory !== 'land' && activeCategory !== 'roads' && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="flex gap-4 p-4 bg-[#1E293B]/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 overflow-x-auto max-w-[80vw]"
          >
            {buildingCategories[activeCategory]?.map(b => {
              const isLocked = (b.unlockLevel || 1) > currentLevel;
              return (
                <button 
                  key={b.name}
                  disabled={isLocked}
                  onClick={() => { setSelectedBuildingType(b.name); setIsBulldozer(false); setSelectedPlacedBuilding(null); }}
                  className={`flex flex-col items-center gap-2 p-4 w-32 rounded-2xl transition-all relative ${
                    isLocked 
                      ? 'bg-[#0F172A]/50 border border-white/5 opacity-50 cursor-not-allowed grayscale' 
                      : selectedBuildingType === b.name 
                        ? 'bg-gradient-to-b from-[#2563EB]/40 to-[#1D4ED8]/20 border border-[#2563EB] shadow-[0_0_15px_rgba(37,99,235,0.3)]' 
                        : 'bg-[#0F172A] border border-white/5 hover:border-white/20 hover:-translate-y-1'
                  }`}
                >
                  <div className="text-3xl">{b.icon}</div>
                  <div className="text-sm font-semibold text-white text-center leading-tight">{b.name}</div>
                  {isLocked ? (
                    <div className="text-[10px] font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded-lg w-full text-center">
                      🔒 LVL {b.unlockLevel}
                    </div>
                  ) : (
                    <div className="text-xs font-bold text-[#7C3AED] bg-[#7C3AED]/10 px-2 py-1 rounded-lg w-full text-center">
                      {b.cost.toLocaleString()} CTK
                    </div>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Toolbar */}
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center gap-2 bg-[#0F172A]/90 backdrop-blur-xl border border-white/10 rounded-2xl px-4 py-3 shadow-2xl"
      >
        <button 
          className={toolClass(buildGuideMode)}
          onClick={() => setBuildGuideMode(!buildGuideMode)}
        >
          <Map size={24} className="mb-1" />
          <span className="text-[10px] uppercase font-bold tracking-wider">Guide</span>
        </button>
        
        <button 
          className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 ${isMoveTool ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}`}
          onClick={() => { setIsMoveTool(true); setIsBulldozer(false); setSelectedBuildingType(null); setActiveCategory(null); setSelectedParcel(null); setMovingBuilding(null); }}
        >
          <Hand size={24} className="mb-1" />
          <span className="text-[10px] uppercase font-bold tracking-wider">Move</span>
        </button>

        <button 
          className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 ${isBulldozer ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}`}
          onClick={() => { setIsBulldozer(true); setIsMoveTool(false); setSelectedBuildingType(null); setActiveCategory(null); setSelectedParcel(null); setMovingBuilding(null); }}
        >
          <Trash2 size={24} className="mb-1" />
          <span className="text-[10px] uppercase font-bold tracking-wider">Demolish</span>
        </button>
        
        <div className="w-[1px] h-12 bg-white/10 mx-2 rounded-full"></div>

        <button 
          className={toolClass(activeCategory === 'land')}
          onClick={() => handleCategorySelect('land')}
        >
          <span className="text-24px mb-1">🗺️</span>
          <span className="text-[10px] uppercase font-bold tracking-wider">Land</span>
        </button>

        <button 
          className={toolClass(activeCategory === 'roads')}
          onClick={() => handleCategorySelect('roads')}
        >
          <span className="text-24px mb-1">🛣️</span>
          <span className="text-[10px] uppercase font-bold tracking-wider">Roads</span>
        </button>

        {categories.map(cat => (
          <button 
            key={cat} 
            className={toolClass(activeCategory === cat)}
            onClick={() => handleCategorySelect(cat)}
          >
            <span className="text-24px mb-1">
              {cat === 'residential' ? '🏘️' : cat === 'commercial' ? '🏪' : cat === 'industrial' ? '🏭' : cat === 'civic' ? '🏛️' : cat === 'agricultural' ? '🌾' : cat === 'transport' ? '🚆' : '🏗️'}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider">{cat}</span>
          </button>
        ))}
      </motion.div>
      </div>
    </div>
  );
}
