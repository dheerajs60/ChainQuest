import React from 'react';
import { Construction, CheckCircle, Clock } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

export default function Projects() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const { gameState } = useGameState(teamId);

  const projects = [
    { id: 'p1', name: 'National High-Speed Rail', cost: 15000000, duration: '12 Months', status: 'available', desc: 'Connects major cities, boosting economic growth by 15%.' },
    { id: 'p2', name: 'Space Elevator', cost: 250000000, duration: '60 Months', status: 'locked', reqLevel: 9, desc: 'A colossal engineering feat unlocking cheap orbit access.' },
    { id: 'p3', name: 'Global Seed Vault', cost: 5000000, duration: '6 Months', status: 'active', progress: 45, desc: 'Protects agriculture against global crises.' },
    { id: 'p4', name: 'Deep Sea Mining Rig', cost: 85000000, duration: '24 Months', status: 'locked', reqLevel: 6, desc: 'Extracts rare earth metals directly from the ocean floor.' }
  ];

  const currentLevel = gameState?.level || 1;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Construction size={32} className="text-orange-600" /> Mega Projects
          </h1>
          <p className="text-slate-600 mt-2 text-lg">Massive national undertakings that permanently alter your country's capabilities.</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-500 font-bold mb-1">Available Treasury</div>
          <div className="text-2xl font-bold text-emerald-600">${(gameState?.treasury || 0).toLocaleString()}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map(project => {
          const isLocked = project.status === 'locked' && project.reqLevel > currentLevel;
          
          return (
            <div key={project.id} className={`bg-white p-6 rounded-2xl border ${project.status === 'active' ? 'border-orange-500 shadow-lg shadow-orange-500/10' : 'border-slate-200 shadow-sm'} ${isLocked ? 'opacity-60' : ''}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{project.name}</h3>
                  <div className="flex gap-4 mt-2 text-sm font-semibold">
                    <span className="text-blue-600">Cost: ${project.cost.toLocaleString()}</span>
                    <span className="text-slate-500 flex items-center gap-1"><Clock size={14}/> {project.duration}</span>
                  </div>
                </div>
              </div>
              
              <p className="text-slate-600 text-sm mb-6">{project.desc}</p>
              
              {project.status === 'active' ? (
                <div>
                  <div className="flex justify-between text-sm font-bold text-orange-600 mb-2">
                    <span>Under Construction</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: `${project.progress}%` }}></div>
                  </div>
                </div>
              ) : project.status === 'completed' ? (
                <div className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 py-2 px-4 rounded-lg justify-center">
                  <CheckCircle size={20} /> Project Completed
                </div>
              ) : isLocked ? (
                <button disabled className="w-full py-3 bg-slate-100 text-slate-400 font-bold rounded-xl cursor-not-allowed uppercase tracking-wider text-sm">
                  Requires Level {project.reqLevel}
                </button>
              ) : (
                <button className="w-full py-3 bg-slate-900 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors shadow-md">
                  Initiate Project
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  );
}
