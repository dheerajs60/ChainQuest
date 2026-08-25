import React, { useState, useEffect } from 'react';
import { Trophy, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export default function Leaderboard() {
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/teams`)
      .then(res => res.json())
      .then(data => {
        // Sort by GDP for the leaderboard
        const sorted = data.sort((a, b) => (b.country?.[0]?.gdp || 0) - (a.country?.[0]?.gdp || 0));
        setTeams(sorted);
      })
      .catch(err => console.error("Failed to load leaderboard", err));
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <Trophy size={32} className="text-blue-600" /> Global Leaderboard
        </h1>
        <p className="text-slate-600 mt-2 text-lg">Rankings of all participating nations based on Gross Domestic Product.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-xs">
                <th className="py-4 px-6 text-center font-semibold w-16">Rank</th>
                <th className="py-4 px-6 font-semibold">Nation</th>
                <th className="py-4 px-6 font-semibold">GDP (USD)</th>
                <th className="py-4 px-6 font-semibold">Population</th>
                <th className="py-4 px-6 font-semibold">Approval</th>
                <th className="py-4 px-6 font-semibold">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teams.map((t, idx) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className={`py-4 px-6 text-center font-bold ${idx < 3 ? 'text-blue-600 text-base' : 'text-slate-400'}`}>
                    #{idx + 1}
                  </td>
                  <td className="py-4 px-6 font-bold text-slate-900">
                    {t.country?.[0]?.name || t.name}
                  </td>
                  <td className="py-4 px-6 font-semibold text-emerald-600">
                    ${t.country?.[0]?.gdp?.toLocaleString() || 0}
                  </td>
                  <td className="py-4 px-6 font-medium text-slate-700">
                    {t.country?.[0]?.population?.toLocaleString() || 0}
                  </td>
                  <td className="py-4 px-6 font-medium text-slate-700">
                    {t.country?.[0]?.satisfaction || 0}%
                  </td>
                  <td className="py-4 px-6">
                    {idx % 3 === 0 ? <ArrowUpRight size={20} className="text-emerald-500" /> : 
                     idx % 3 === 1 ? <ArrowDownRight size={20} className="text-red-500" /> : 
                     <Minus size={20} className="text-slate-400" />}
                  </td>
                </tr>
              ))}
              {teams.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500 font-medium">
                    Loading leaderboard data...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
