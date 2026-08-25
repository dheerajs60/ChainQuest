import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Pickaxe, MapPin, X, Coins, Users, Hexagon, Mountain, DollarSign, Trash2, ArrowUpCircle, AlertTriangle, Activity } from 'lucide-react';

export default function ContextPanel({
  gameState,
  selectedPlacedBuilding,
  setSelectedPlacedBuilding,
  selectedBuildingType,
  isBulldozer,
  buildingsDict,
  handleDemolish,
  activeCategory,
  draftRoads,
  confirmDraftRoads,
  setDraftRoads,
  selectedParcel,
  setSelectedParcel,
  handleBuyLand,
  handleUpgrade
}) {
  const bDef = selectedPlacedBuilding ? buildingsDict[selectedPlacedBuilding.type] : null;
  const upgradeCost = (bDef && selectedPlacedBuilding) ? Math.floor(bDef.cost * Math.pow(1.5, selectedPlacedBuilding.level)) : 0;
  const canAffordUpgrade = gameState?.treasury >= upgradeCost;

  return (
    <AnimatePresence>
      {selectedPlacedBuilding && !selectedBuildingType && !isBulldozer && (
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="absolute left-[340px] top-24 w-80 bg-[#0F172A]/90 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-40 flex flex-col"
        >
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <span className="text-2xl">{buildingsDict[selectedPlacedBuilding.type]?.icon || '🏢'}</span>
              {buildingsDict[selectedPlacedBuilding.type]?.name || selectedPlacedBuilding.type}
            </h2>
            <button 
              onClick={() => setSelectedPlacedBuilding(null)}
              className="p-1.5 rounded-full bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#2563EB]/20 border border-[#2563EB]/50 flex items-center justify-center text-[#2563EB] font-bold text-xl shadow-inner">
                L{selectedPlacedBuilding.level || 1}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Status</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <Activity size={14}/> {selectedPlacedBuilding.status || 'Active'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl flex flex-col items-center relative overflow-hidden group">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1 flex items-center gap-1"><Users size={12}/> Workers</span>
                <span className="text-xl font-bold text-white">{Math.floor((bDef?.jobs || 0) * Math.pow(1.2, selectedPlacedBuilding.level - 1))}</span>
                {selectedPlacedBuilding.level < 5 && (
                  <div className="absolute inset-0 bg-blue-500/90 flex flex-col items-center justify-center translate-y-full group-hover:translate-y-0 transition-transform">
                    <span className="text-[10px] text-blue-200 uppercase font-bold tracking-wider mb-1">Next Lvl</span>
                    <span className="text-lg font-bold text-white">+{Math.floor((bDef?.jobs || 0) * Math.pow(1.2, selectedPlacedBuilding.level))}</span>
                  </div>
                )}
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl flex flex-col items-center relative overflow-hidden group">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1 flex items-center gap-1"><Hexagon size={12}/> Capacity</span>
                <span className="text-xl font-bold text-[#2563EB]">{Math.floor((bDef?.popCapacity || 0) * Math.pow(1.2, selectedPlacedBuilding.level - 1))}</span>
                {selectedPlacedBuilding.level < 5 && (
                  <div className="absolute inset-0 bg-blue-500/90 flex flex-col items-center justify-center translate-y-full group-hover:translate-y-0 transition-transform">
                    <span className="text-[10px] text-blue-200 uppercase font-bold tracking-wider mb-1">Next Lvl</span>
                    <span className="text-lg font-bold text-white">+{Math.floor((bDef?.popCapacity || 0) * Math.pow(1.2, selectedPlacedBuilding.level))}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-2">
              {selectedPlacedBuilding.level < 5 && (
                <div className={`p-3 rounded-xl border flex items-center justify-between ${canAffordUpgrade ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                  <div className="flex items-center gap-2">
                    <ArrowUpCircle size={16} className={canAffordUpgrade ? 'text-emerald-400' : 'text-red-400'} />
                    <span className={`text-xs font-bold uppercase tracking-wide ${canAffordUpgrade ? 'text-emerald-400' : 'text-red-400'}`}>
                      {canAffordUpgrade ? 'Upgrade Cost' : 'Insufficient Funds'}
                    </span>
                  </div>
                  <span className={`text-sm font-bold ${canAffordUpgrade ? 'text-white' : 'text-red-400'}`}>
                    ${upgradeCost.toLocaleString()}
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <button 
                  onClick={() => handleUpgrade(selectedPlacedBuilding.id)}
                  disabled={selectedPlacedBuilding.level >= 5 || !canAffordUpgrade}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 font-semibold py-3 rounded-xl transition-all border border-blue-500/20 hover:border-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {selectedPlacedBuilding.level >= 5 ? 'Max Level' : 'Upgrade'}
                </button>
                
                <button 
                  onClick={() => handleDemolish(selectedPlacedBuilding.xCoord, selectedPlacedBuilding.yCoord)}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold py-3 rounded-xl transition-all border border-red-500/20 hover:border-red-500/50"
                >
                  <Trash2 size={18} /> Demolish
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeCategory === 'roads' && draftRoads.length > 0 && (
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="absolute right-6 bottom-32 w-72 bg-[#1E293B]/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-5 z-40 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <h3 className="text-white font-bold tracking-tight text-lg">Confirm Road</h3>
            <p className="text-slate-400 text-sm">{draftRoads.length} segment(s) drafted.</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={confirmDraftRoads}
              className="flex-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold py-2 rounded-xl transition-colors shadow-lg shadow-blue-500/20"
            >
              Build All
            </button>
            <button 
              onClick={() => setDraftRoads([])}
              className="px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold py-2 rounded-xl transition-colors border border-red-500/20"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}

      {selectedParcel && activeCategory === 'land' && (
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="absolute left-[340px] top-24 w-80 bg-[#0F172A]/90 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-40 flex flex-col"
        >
          <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <span className="text-2xl">🗺️</span>
              Land Parcel {selectedParcel.id}
            </h2>
            <button 
              onClick={() => setSelectedParcel(null)}
              className="p-1.5 rounded-full bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
          
          <div className="p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-sm font-semibold text-slate-400">Status</span>
              <span className={`text-sm font-bold px-2 py-1 rounded-md ${selectedParcel.isOwned ? 'bg-[#2563EB]/20 text-[#2563EB]' : (selectedParcel.isAvailable ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400')}`}>
                {selectedParcel.isOwned ? 'Owned' : (selectedParcel.isAvailable ? 'Available' : 'Locked')}
              </span>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-sm font-semibold text-slate-400 flex items-center gap-1"><Hexagon size={14}/> Size</span>
              <span className="text-sm font-bold text-white">4 km²</span>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-sm font-semibold text-slate-400 flex items-center gap-1"><Mountain size={14}/> Terrain</span>
              <span className="text-sm font-bold text-emerald-400">Grassland</span>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-sm font-semibold text-slate-400 flex items-center gap-1"><DollarSign size={14}/> Price</span>
              <span className="text-sm font-bold text-amber-400">$100,000</span>
            </div>

            {selectedParcel.isAvailable && !selectedParcel.isOwned && (
              <button 
                onClick={handleBuyLand}
                className="mt-4 w-full bg-[#10B981] hover:bg-[#059669] text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                <DollarSign size={18} /> Purchase Territory
              </button>
            )}

            {!selectedParcel.isAvailable && !selectedParcel.isOwned && (
              <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center font-medium">
                You must purchase adjacent land first to expand here.
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
