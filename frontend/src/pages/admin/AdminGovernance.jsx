import React, { useState } from 'react';
import { Users, FileText, CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function AdminGovernance() {
  const [proposals] = useState([
    { id: 'P-1092', title: 'Global Carbon Tax', proposer: 'AlphaTeam', support: '82%', status: 'Active Voting', ends: '2 days' },
    { id: 'P-1093', title: 'Open Borders Initiative', proposer: 'BetaTeam', support: '45%', status: 'Active Voting', ends: '4 hours' },
    { id: 'P-1091', title: 'Interstellar Research Funding', proposer: 'GammaTeam', support: '95%', status: 'Passed', ends: '-' },
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Global Governance</h2>
        <p className="text-slate-500">Monitor international proposals, voting metrics, and active platform policies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Pending Proposals */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={20} className="text-blue-600" />
              <h3 className="font-bold text-slate-800 text-lg">Active Proposals</h3>
            </div>
          </div>
          
          <div className="p-5 flex flex-col gap-4">
            {proposals.map(p => (
              <div key={p.id} className="p-4 border border-slate-100 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-slate-900">{p.title}</h4>
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${p.status === 'Passed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                    {p.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500 flex gap-4 mb-4">
                  <span>Proposer: <strong className="text-slate-700">{p.proposer}</strong></span>
                  <span>Ends in: <strong className="text-slate-700">{p.ends}</strong></span>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-500">Support</span>
                      <span className="text-blue-600">{p.support}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: p.support }}></div>
                    </div>
                  </div>
                  {p.status === 'Active Voting' && (
                    <div className="flex gap-2">
                      <button className="text-emerald-600 hover:bg-emerald-50 p-1.5 rounded transition-colors" title="Force Approve">
                        <CheckCircle2 size={18} />
                      </button>
                      <button className="text-red-600 hover:bg-red-50 p-1.5 rounded transition-colors" title="Veto">
                        <XCircle size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Policies */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={20} className="text-emerald-600" />
              <h3 className="font-bold text-slate-800 text-lg">Platform Policies</h3>
            </div>
          </div>
          
          <div className="p-5 flex flex-col gap-4">
            <div className="flex items-start gap-3 p-4 border border-emerald-100 bg-emerald-50/30 rounded-lg">
              <CheckCircle2 className="text-emerald-500 mt-0.5 shrink-0" size={18} />
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Interstellar Research Funding</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">All nations receive a 10% boost to research generation globally.</p>
                <span className="text-[10px] text-slate-400 font-bold uppercase mt-2 block">Passed 2 weeks ago</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 border border-emerald-100 bg-emerald-50/30 rounded-lg">
              <CheckCircle2 className="text-emerald-500 mt-0.5 shrink-0" size={18} />
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Universal Basic Income Treaty</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">Treasuries automatically deduct 1% CTK per tick to fund global civilian happiness.</p>
                <span className="text-[10px] text-slate-400 font-bold uppercase mt-2 block">Passed 1 month ago</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
