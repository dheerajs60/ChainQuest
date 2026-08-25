import React, { useState, useEffect } from 'react';
import { Users, Landmark, Plus, Search, Eye, Settings, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AdminNations() {
  const [teams, setTeams] = useState([]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchNations();
  }, []);

  const fetchNations = () => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/teams`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTeams(data);
      })
      .catch(console.error);
  };

  const handleCreateNation = async (e) => {
    e.preventDefault();
    const teamName = e.target.teamName.value;
    const password = e.target.password.value;
    const startingTreasury = e.target.startingTreasury.value;
    const pmWallet = e.target.pmWallet.value;
    const startingPop = e.target.startingPop.value;
    
    try {
      // Re-using the createTeam endpoint which initializes CTK/Treasury
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamName, password, startingTreasury }) // Expanding backend later to support pmWallet/pop
      });
      const data = await res.json();
      if (res.ok) {
        alert(`Success! Created ${teamName}.`);
        setIsCreating(false);
        fetchNations();
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Error creating team');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Registered Nations</h2>
          <p className="text-slate-500">Manage all sovereign entities on the ChainQuest platform.</p>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors shadow-sm"
        >
          <Plus size={18} /> {isCreating ? 'Cancel Creation' : 'Create Nation'}
        </button>
      </div>

      {isCreating && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 animate-in slide-in-from-top-4 fade-in duration-200">
          <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
            <Landmark size={20} className="text-blue-600" />
            <h3 className="font-bold text-slate-900 text-lg">Initialize Sovereign Nation</h3>
          </div>
          <form onSubmit={handleCreateNation} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 text-slate-700 font-medium text-sm">Nation / Team Name</label>
              <input name="teamName" type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900" placeholder="e.g. Omega Republic" required />
            </div>
            <div>
              <label className="block mb-2 text-slate-700 font-medium text-sm">Prime Minister (PM) Temp Password</label>
              <input name="password" type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900" placeholder="Temporary password" required />
            </div>
            <div>
              <label className="block mb-2 text-slate-700 font-medium text-sm">PM Ethereum Wallet Address</label>
              <input name="pmWallet" type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900" placeholder="0x..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-slate-700 font-medium text-sm">Starting Treasury ($)</label>
                <input name="startingTreasury" type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900" defaultValue="5000000" required />
              </div>
              <div>
                <label className="block mb-2 text-slate-700 font-medium text-sm">Starting Pop.</label>
                <input name="startingPop" type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900" defaultValue="50000" required />
              </div>
            </div>
            <div className="md:col-span-2 pt-4 border-t border-slate-100 flex justify-end">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-8 rounded-lg transition-colors shadow-sm">
                Create Nation & Mint Tokens
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="Search nations..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto p-5">
          <table className="w-full text-left text-sm text-slate-600">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                <th className="pb-3 font-semibold">Nation Name</th>
                <th className="pb-3 font-semibold">Population</th>
                <th className="pb-3 font-semibold">GDP</th>
                <th className="pb-3 font-semibold">Treasury</th>
                <th className="pb-3 font-semibold">CTK Balance</th>
                <th className="pb-3 font-semibold">Approval</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.map(t => (
                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="py-4 font-semibold text-slate-900 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200 flex flex-shrink-0 items-center justify-center text-[10px]">{t.name.charAt(0)}</div>
                    {t.country?.[0]?.name || t.name}
                  </td>
                  <td className="py-4">{t.country?.[0]?.population?.toLocaleString() || 0}</td>
                  <td className="py-4 text-emerald-600 font-medium">${t.country?.[0]?.gdp?.toLocaleString() || 0}</td>
                  <td className="py-4 text-emerald-600 font-medium">${t.country?.[0]?.treasury?.toLocaleString() || 0}</td>
                  <td className="py-4 text-indigo-600 font-medium">{t.country?.[0]?.ctkBalance?.toLocaleString() || 0} CTK</td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${t.country?.[0]?.satisfaction > 70 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {t.country?.[0]?.satisfaction || 0}%
                    </span>
                  </td>
                  <td className="py-4">
                    <span className="flex items-center gap-1 text-emerald-600 font-medium text-xs">
                      <CheckCircle2 size={14} /> Active
                    </span>
                  </td>
                  <td className="py-4">
                    <div className="flex justify-end gap-2">
                      <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Eye size={16} /></button>
                      <button className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"><Settings size={16} /></button>
                      <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><ShieldAlert size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {teams.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-500">No nations registered yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
