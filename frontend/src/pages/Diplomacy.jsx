import React, { useState, useEffect } from 'react';
import { Globe, Handshake, Shield, AlertTriangle, Search, FileText } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

export default function Diplomacy() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const role = localStorage.getItem('chainquest_cabinet_role');
  const { gameState } = useGameState(teamId);
  const [nations, setNations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNation, setSelectedNation] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/teams`)
      .then(res => res.json())
      .then(data => {
        // Filter out own nation and map data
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
        setLoading(false);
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
    <div className="max-w-7xl mx-auto flex gap-6 h-[calc(100vh-8rem)]">
      
      {/* Left Column: World Overview */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
              <Globe size={28} className="text-[#2563EB]" /> Global Overview
            </h1>
            <p className="text-sm text-slate-600 mt-1">Monitor international relations and global stability.</p>
          </div>
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search nations..." className="pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm w-64 focus:outline-none focus:border-blue-500" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="col-span-full p-8 text-center text-slate-500">Scanning global networks...</div>
          ) : nations.length === 0 ? (
            <div className="col-span-full p-8 text-center text-slate-500">No other nations found on this server.</div>
          ) : (
            nations.map(nation => (
              <div 
                key={nation.id}
                onClick={() => setSelectedNation(nation)}
                className={`p-5 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedNation?.id === nation.id 
                    ? 'border-blue-500 bg-blue-50/50 shadow-md' 
                    : 'border-slate-100 hover:border-blue-300 bg-white shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-slate-900">{nation.name}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    nation.status === 'HOSTILE' ? 'bg-red-100 text-red-700' :
                    nation.status === 'FRIENDLY' ? 'bg-emerald-100 text-emerald-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {nation.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-slate-500 text-xs">GDP</div>
                    <div className="font-semibold text-slate-800">${(nation.gdp || 0).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs">Population</div>
                    <div className="font-semibold text-slate-800">{(nation.population || 0).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Column: Diplomacy Action Panel */}
      <div className="w-96 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
        {selectedNation ? (
          <>
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-900 mb-1">{selectedNation.name}</h2>
              <p className="text-sm text-slate-500 font-medium">Diplomatic Status: <span className="text-slate-900">{selectedNation.status}</span></p>
            </div>
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Nation Intelligence</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-500">Active Treaties</span>
                    <span className="font-semibold text-slate-900">{selectedNation.treaties}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-500">Trade Volume</span>
                    <span className="font-semibold text-slate-900">$0 / mo</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-500">Embassy Status</span>
                    <span className="font-semibold text-slate-400 italic">None</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Diplomatic Actions</h3>
                <div className="space-y-2">
                  <button onClick={handleProposeTrade} className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors text-left group">
                    <div className="flex items-center gap-3">
                      <Handshake size={18} className="text-blue-500" />
                      <span className="font-semibold text-slate-700 group-hover:text-blue-700">Propose Trade Agreement</span>
                    </div>
                  </button>
                  <button className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 transition-colors text-left group">
                    <div className="flex items-center gap-3">
                      <Shield size={18} className="text-emerald-500" />
                      <span className="font-semibold text-slate-700 group-hover:text-emerald-700">Form Alliance</span>
                    </div>
                  </button>
                  <button className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-colors text-left group">
                    <div className="flex items-center gap-3">
                      <AlertTriangle size={18} className="text-red-500" />
                      <span className="font-semibold text-slate-700 group-hover:text-red-700">Impose Sanctions</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
            <Globe size={48} className="mb-4 text-slate-200" />
            <p className="font-medium text-slate-500">Select a nation from the global map to view diplomatic options.</p>
          </div>
        )}
      </div>

    </div>
  );
}
