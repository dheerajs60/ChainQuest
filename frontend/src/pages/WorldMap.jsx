import React, { useState, useEffect } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup, Sphere, Graticule } from 'react-simple-maps';
import { Globe, Handshake, Shield, AlertTriangle, Search } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export default function WorldMap() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const role = localStorage.getItem('chainquest_cabinet_role');
  const { gameState } = useGameState(teamId);
  const [nations, setNations] = useState([]);
  const [selectedNation, setSelectedNation] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/teams`)
      .then(res => res.json())
      .then(data => {
        const otherNations = data
          .filter(t => t.id !== teamId && t.country)
          .map(t => ({
            id: t.id,
            name: t.country.name,
            population: t.country.population,
            gdp: t.country.gdp,
            status: Math.random() > 0.7 ? 'HOSTILE' : Math.random() > 0.4 ? 'NEUTRAL' : 'FRIENDLY',
            treaties: Math.floor(Math.random() * 3)
          }));
        setNations(otherNations);
      })
      .catch(console.error);
  }, [teamId]);

  const handleProposeTrade = () => {
    if (role !== 'DIPLOMACY' && role !== 'PM') {
      return alert("Only the Foreign Affairs Minister or PM can propose trade agreements.");
    }
    alert(`Trade Agreement proposal sent to ${selectedNation.name}. Awaiting their cabinet approval.`);
  };

  return (
    <div className="max-w-[1600px] mx-auto flex gap-6 h-[calc(100vh-6rem)] pt-4">
      
      {/* Left Column: Interactive World Map */}
      <div className="flex-1 bg-[#0f172a] rounded-2xl shadow-xl border border-slate-700 overflow-hidden relative">
        <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-md p-4 rounded-xl border border-slate-700 shadow-lg">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Globe size={24} className="text-blue-400" /> Global Command
          </h1>
          <p className="text-xs text-slate-400 mt-1">Geopolitical Overview & Trade Routes</p>
        </div>

        <ComposableMap projectionConfig={{ scale: 200 }} width={800} height={600} style={{ width: "100%", height: "100%" }}>
          <ZoomableGroup zoom={1}>
            <Sphere stroke="#1e293b" strokeWidth={0.5} />
            <Graticule stroke="#1e293b" strokeWidth={0.5} />
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const isSelected = selectedNation?.name === geo.properties.name;
                  // In a real app we'd map geo.properties.name to our DB names. 
                  // For now, let's just make it interactive.
                  const isDbNation = nations.some(n => n.name.toLowerCase().includes(geo.properties.name.toLowerCase()));
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => {
                        const matched = nations.find(n => n.name.toLowerCase().includes(geo.properties.name.toLowerCase()));
                        if (matched) {
                          setSelectedNation(matched);
                        } else {
                          setSelectedNation({ name: geo.properties.name, status: 'UNREGISTERED', gdp: 0, population: 0, treaties: 0 });
                        }
                      }}
                      style={{
                        default: {
                          fill: isSelected ? "#3b82f6" : isDbNation ? "#10b981" : "#334155",
                          outline: "none"
                        },
                        hover: {
                          fill: "#60a5fa",
                          outline: "none",
                          cursor: "pointer"
                        },
                        pressed: {
                          fill: "#2563eb",
                          outline: "none"
                        }
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>
      </div>

      {/* Right Column: Diplomacy Action Panel */}
      <div className="w-[400px] bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        {selectedNation ? (
          <>
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{selectedNation.name}</h2>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                  selectedNation.status === 'HOSTILE' ? 'bg-red-100 text-red-700' :
                  selectedNation.status === 'FRIENDLY' ? 'bg-emerald-100 text-emerald-700' :
                  selectedNation.status === 'UNREGISTERED' ? 'bg-slate-200 text-slate-500' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {selectedNation.status}
                </span>
              </div>
            </div>
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="text-slate-500 text-xs mb-1">GDP</div>
                  <div className="font-bold text-slate-900">${(selectedNation.gdp || 0).toLocaleString()}</div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="text-slate-500 text-xs mb-1">Population</div>
                  <div className="font-bold text-slate-900">{(selectedNation.population || 0).toLocaleString()}</div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Diplomatic Actions</h3>
                
                {selectedNation.status === 'UNREGISTERED' ? (
                  <div className="text-sm text-slate-500 text-center p-4 bg-slate-50 rounded-lg border border-slate-200">
                    This territory is currently unmanaged. No diplomatic actions available.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button onClick={handleProposeTrade} className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 hover:shadow-sm transition-all text-left group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                          <Handshake size={20} className="text-blue-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 group-hover:text-blue-700">Propose Trade</div>
                          <div className="text-xs text-slate-500 mt-0.5">Negotiate resources and CTK</div>
                        </div>
                      </div>
                    </button>
                    
                    <button className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-sm transition-all text-left group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                          <Shield size={20} className="text-emerald-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 group-hover:text-emerald-700">Form Alliance</div>
                          <div className="text-xs text-slate-500 mt-0.5">Mutual defense pact</div>
                        </div>
                      </div>
                    </button>
                    
                    <button className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-red-500 hover:bg-red-50 hover:shadow-sm transition-all text-left group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                          <AlertTriangle size={20} className="text-red-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 group-hover:text-red-700">Sanction Nation</div>
                          <div className="text-xs text-slate-500 mt-0.5">Cut off trade and relations</div>
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
            <Globe size={48} className="mb-4 text-slate-200" />
            <h3 className="text-lg font-bold text-slate-700 mb-2">No Target Selected</h3>
            <p className="font-medium text-slate-500 text-sm">Select a nation from the geopolitical map to initiate diplomacy.</p>
          </div>
        )}
      </div>

    </div>
  );
}
