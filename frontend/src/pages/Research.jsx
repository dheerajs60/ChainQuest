import React, { useState } from 'react';
import { FlaskConical, Lock, Unlock, CheckCircle, ArrowRight } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

export default function Research() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const { gameState } = useGameState(teamId);
  const [activeCategory, setActiveCategory] = useState('Architecture');

  const categories = ['Architecture', 'Energy', 'Industry', 'Technology', 'Medicine'];

  const techTree = {
    Architecture: [
      { id: 'arch1', name: 'Basic Architecture', status: 'unlocked', cost: 0, desc: 'Foundational city buildings.', x: 1, y: 1 },
      { id: 'arch2', name: 'Advanced Materials', status: 'researching', cost: 50000, desc: 'Reduces construction costs by 10%.', x: 2, y: 1, req: ['arch1'] },
      { id: 'arch3', name: 'High-Density Zoning', status: 'locked', cost: 150000, desc: 'Unlocks High-Rise Apartments.', x: 3, y: 0.5, req: ['arch2'] },
      { id: 'arch4', name: 'Eco-Construction', status: 'locked', cost: 200000, desc: 'Unlocks Eco-Villages and reduces maintenance.', x: 3, y: 1.5, req: ['arch2'] },
      { id: 'arch5', name: 'Mega Structures', status: 'locked', cost: 1000000, desc: 'Allows construction of Mega Projects.', x: 4, y: 1, req: ['arch3', 'arch4'] },
    ],
    Energy: [
      { id: 'eng1', name: 'Basic Power Grid', status: 'unlocked', cost: 0, desc: 'Unlocks Coal Power Plants.', x: 1, y: 1 },
      { id: 'eng2', name: 'Renewable Energy', status: 'locked', cost: 150000, desc: 'Unlocks Solar Farms and Wind Turbines.', x: 2, y: 0.5, req: ['eng1'] },
      { id: 'eng3', name: 'Nuclear Fission', status: 'locked', cost: 500000, desc: 'Unlocks Nuclear Power Plants.', x: 2, y: 1.5, req: ['eng1'] },
      { id: 'eng4', name: 'Smart Grid', status: 'locked', cost: 300000, desc: 'Increases energy efficiency by 20%.', x: 3, y: 1, req: ['eng2', 'eng3'] },
      { id: 'eng5', name: 'Fusion Research', status: 'locked', cost: 5000000, desc: 'Infinite clean energy. End-game tech.', x: 4, y: 1, req: ['eng4'] },
    ],
    // Placeholders for others to prevent massive file size
    Industry: [],
    Technology: [],
    Medicine: []
  };

  const currentNodes = techTree[activeCategory] || [];

  return (
    <div className="max-w-[1400px] mx-auto p-4 sm:p-6 h-[calc(100vh-6rem)] flex flex-col">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <FlaskConical size={32} className="text-blue-600" /> National Research & Development
          </h1>
          <p className="text-slate-600 mt-2 text-lg">Direct scientific funding to unlock advanced progression trees.</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-500 font-bold mb-1">Available Treasury</div>
          <div className="text-2xl font-bold text-emerald-600">${(gameState?.treasury || 0).toLocaleString()}</div>
        </div>
      </div>

      <div className="flex gap-2 mb-6 border-b border-slate-200 pb-2 overflow-x-auto">
        {categories.map(c => (
          <button 
            key={c}
            onClick={() => setActiveCategory(c)}
            className={`px-6 py-2.5 rounded-full font-bold transition-all whitespace-nowrap ${
              activeCategory === c 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex-1 bg-slate-900 rounded-2xl border border-slate-700 relative overflow-auto p-12">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}></div>

        <div className="relative w-[1200px] h-[600px]">
          {/* Draw connecting lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {currentNodes.map(node => {
              if (!node.req) return null;
              return node.req.map(reqId => {
                const parent = currentNodes.find(n => n.id === reqId);
                if (!parent) return null;
                const startX = parent.x * 250;
                const startY = parent.y * 200;
                const endX = node.x * 250;
                const endY = node.y * 200;
                return (
                  <path 
                    key={`${reqId}-${node.id}`}
                    d={`M ${startX} ${startY} C ${startX + 100} ${startY}, ${endX - 100} ${endY}, ${endX} ${endY}`}
                    fill="none"
                    stroke={node.status === 'unlocked' ? '#3b82f6' : '#334155'}
                    strokeWidth="4"
                    strokeDasharray={node.status === 'researching' ? '5,5' : 'none'}
                    className={node.status === 'researching' ? 'animate-pulse' : ''}
                  />
                );
              });
            })}
          </svg>

          {/* Draw Nodes */}
          {currentNodes.map(node => {
            const isUnlocked = node.status === 'unlocked';
            const isResearching = node.status === 'researching';
            
            return (
              <div 
                key={node.id} 
                className={`absolute w-[220px] -ml-[110px] -mt-[60px] p-4 rounded-xl border-2 backdrop-blur-sm transition-all z-10 ${
                  isUnlocked ? 'bg-blue-900/40 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]' :
                  isResearching ? 'bg-amber-900/40 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)]' :
                  'bg-slate-800/80 border-slate-700 opacity-70 hover:opacity-100 hover:border-slate-500'
                }`}
                style={{
                  left: node.x * 250,
                  top: node.y * 200,
                }}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    {isUnlocked && <Unlock size={16} className="text-blue-400" />}
                    {isResearching && <FlaskConical size={16} className="text-amber-400 animate-pulse" />}
                    {!isUnlocked && !isResearching && <Lock size={16} className="text-slate-500" />}
                    <h3 className="font-bold text-white text-sm">{node.name}</h3>
                  </div>
                </div>
                
                <p className="text-xs text-slate-400 mb-3 leading-snug">{node.desc}</p>
                
                {isResearching ? (
                  <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 w-[45%]"></div>
                  </div>
                ) : !isUnlocked ? (
                  <button className="w-full py-1.5 bg-slate-700 hover:bg-blue-600 text-white text-xs font-bold rounded flex items-center justify-center gap-2 transition-colors">
                    ${node.cost.toLocaleString()} <ArrowRight size={14}/>
                  </button>
                ) : (
                  <div className="text-blue-400 text-xs font-bold flex items-center gap-1">
                    <CheckCircle size={14} /> Researched
                  </div>
                )}
              </div>
            );
          })}
          
          {currentNodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-500 font-bold text-xl">
              Branch data highly classified or unavailable.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
