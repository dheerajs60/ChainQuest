import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, Activity, CheckCircle, Radio } from 'lucide-react';

export default function AdminCrisis() {
  const [activeCrises, setActiveCrises] = useState([
    { id: 'C-001', name: 'Global Energy Shortage', severity: 'High', status: 'Active', affected: 'All Nations', started: '10 hrs ago' },
    { id: 'C-002', name: 'Regional Market Crash', severity: 'Medium', status: 'Mitigated', affected: 'BetaTeam', started: '2 days ago' },
  ]);

  const triggerCrisis = async (type) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/crisis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      const data = await res.json();
      if (res.ok) alert(`Crisis triggered: ${type}. Affected all connected cities.`);
      else alert(`Error: ${data.error}`);
    } catch (e) {
      console.error(e);
      alert('Failed to trigger crisis');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Crisis Center</h2>
        <p className="text-slate-500">Monitor and manually override global ML-driven socio-economic events.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Active Crises */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity size={20} className="text-slate-400" />
              <h3 className="font-bold text-slate-800 text-lg">Active Global Events</h3>
            </div>
          </div>
          
          <div className="overflow-x-auto p-5">
            <table className="w-full text-left text-sm text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                  <th className="pb-3 font-semibold">Crisis</th>
                  <th className="pb-3 font-semibold">Affected Nations</th>
                  <th className="pb-3 font-semibold">Severity</th>
                  <th className="pb-3 font-semibold">Start Time</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeCrises.map((c) => (
                  <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-4 font-semibold text-slate-900">{c.name}</td>
                    <td className="py-4">{c.affected}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${c.severity === 'High' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                        {c.severity}
                      </span>
                    </td>
                    <td className="py-4 text-xs text-slate-400 uppercase">{c.started}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${c.status === 'Active' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {c.status === 'Active' ? (
                        <button className="text-emerald-600 hover:text-emerald-700 font-medium text-xs flex items-center justify-end gap-1 w-full">
                          <CheckCircle size={14} /> Resolve
                        </button>
                      ) : (
                        <span className="text-slate-300 text-xs">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manual Trigger Panel */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6">
            <h3 className="text-lg font-bold text-red-600 flex items-center gap-2 mb-2">
              <ShieldAlert size={20} /> Override Panel
            </h3>
            <p className="text-slate-600 mb-6 text-sm">Force-trigger a severe event. This bypasses the ML predictor and immediately affects game state.</p>
            
            <div className="flex flex-col gap-3">
              <button onClick={() => triggerCrisis('Global Pandemic')} className="flex items-center justify-between bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 font-semibold py-3 px-4 rounded-lg transition-colors text-sm">
                <span className="flex items-center gap-2"><AlertTriangle size={16} /> Global Pandemic</span>
                <span className="text-xs text-red-400">Sev: HIGH</span>
              </button>
              <button onClick={() => triggerCrisis('Economic Crash')} className="flex items-center justify-between bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 font-semibold py-3 px-4 rounded-lg transition-colors text-sm">
                <span className="flex items-center gap-2"><AlertTriangle size={16} /> Economic Crash</span>
                <span className="text-xs text-red-400">Sev: HIGH</span>
              </button>
              <button onClick={() => triggerCrisis('Natural Disaster')} className="flex items-center justify-between bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-700 font-semibold py-3 px-4 rounded-lg transition-colors text-sm">
                <span className="flex items-center gap-2"><AlertTriangle size={16} /> Natural Disaster</span>
                <span className="text-xs text-amber-500">Sev: MED</span>
              </button>
              <button onClick={() => triggerCrisis('Labor Strike')} className="flex items-center justify-between bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-700 font-semibold py-3 px-4 rounded-lg transition-colors text-sm">
                <span className="flex items-center gap-2"><AlertTriangle size={16} /> Labor Strike</span>
                <span className="text-xs text-amber-500">Sev: MED</span>
              </button>
            </div>
          </div>

          <div className="p-5 bg-slate-900 rounded-xl shadow-sm border border-slate-800 text-white flex gap-4">
            <Radio className="text-emerald-400 shrink-0" size={24} />
            <div>
              <div className="font-bold text-sm mb-1">ML Predictor Node</div>
              <div className="text-xs text-slate-400 leading-relaxed">
                The machine learning cluster is monitoring global indices. Next automated crisis check in: <strong className="text-emerald-400">42:15</strong>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
