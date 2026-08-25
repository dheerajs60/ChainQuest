import React, { useState, useEffect } from 'react';
import { Activity, Globe, Landmark, Users, Database, Server, Clock, Zap } from 'lucide-react';
import { useWeb3 } from '../../context/Web3Context';
import { io } from 'socket.io-client';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

export default function AdminOverview() {
  const [stats, setStats] = useState({
    registeredNations: 0,
    activeNations: 0,
    totalPopulation: 0,
    combinedGdp: 0,
    totalTreasury: 0,
  });

  const [ledger, setLedger] = useState([]);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchTransactions();

    const socket = io(API_URL);
    socket.on('admin_tick', (data) => {
      // Real-time tick update received, trigger a UI refresh of the dashboard
      fetchStats();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchStats = () => {
    // Fetch stats
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/teams`)
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        
        const active = data.filter(d => d.country && d.country.length > 0);
        let pop = 0, gdp = 0, treasury = 0;
        active.forEach(t => {
          pop += t.country[0].population || 0;
          gdp += t.country[0].gdp || 0;
          treasury += t.country[0].treasury || 0;
        });
        setStats({
          registeredNations: data.length,
          activeNations: active.length,
          totalPopulation: pop,
          combinedGdp: gdp,
          totalTreasury: treasury,
        });
      })
      .catch(console.error);
  };

  const fetchTransactions = () => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/transactions`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setLedger(data);
        }
      })
      .catch(console.error);

    // Mock Platform Activity (could also come from DB)
    setActivity([
      { title: 'Simulation Running', desc: 'Engine calculating real-time economy.', time: 'Just now', type: 'success' }
    ]);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Platform Overview</h2>
        <p className="text-slate-500">Real-time statistics and global metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Globe} title="Registered Nations" value={stats.registeredNations} color="text-blue-500" bg="bg-blue-50" />
        <StatCard icon={Users} title="Total Population" value={stats.totalPopulation.toLocaleString()} color="text-emerald-500" bg="bg-emerald-50" />
        <StatCard icon={Landmark} title="Combined GDP" value={`$${stats.combinedGdp.toLocaleString()}`} color="text-indigo-500" bg="bg-indigo-50" />
        <StatCard icon={Database} title="Total Treasury" value={`$${stats.totalTreasury.toLocaleString()}`} color="text-amber-500" bg="bg-amber-50" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Activity Feed */}
        <div className="xl:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <Activity size={18} className="text-slate-400" />
            <h3 className="font-bold text-slate-800">Platform Activity</h3>
          </div>
          <div className="p-5 flex-1 overflow-y-auto">
            <div className="flex flex-col gap-6">
              {activity.map((act, i) => (
                <div key={i} className="flex gap-4">
                  <div className={`mt-1 flex-shrink-0 w-2 h-2 rounded-full ${act.type === 'success' ? 'bg-emerald-500' : act.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{act.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{act.desc}</p>
                    <span className="text-[10px] text-slate-400 font-medium uppercase mt-2 block">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Blockchain Ledger */}
        <div className="xl:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server size={18} className="text-slate-400" />
              <h3 className="font-bold text-slate-800">Blockchain Ledger</h3>
            </div>
            <span className="text-xs font-semibold px-2 py-1 bg-emerald-50 text-emerald-600 rounded">Live</span>
          </div>
          <div className="overflow-x-auto p-5">
            <table className="w-full text-left text-sm text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                  <th className="pb-3 font-semibold">Tx Hash</th>
                  <th className="pb-3 font-semibold">Type</th>
                  <th className="pb-3 font-semibold">From</th>
                  <th className="pb-3 font-semibold">To</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((tx, i) => (
                  <tr key={tx.id || i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-4 font-mono text-xs text-blue-600 truncate max-w-[100px]">{tx.hash || tx.id}</td>
                    <td className="py-4 font-medium text-slate-900">{tx.type}</td>
                    <td className="py-4 text-slate-500 truncate max-w-[80px]">{tx.sender || tx.from}</td>
                    <td className="py-4 text-slate-500">{tx.receiver || tx.to}</td>
                    <td className="py-4 font-medium text-slate-700">
                      {tx.amount ? tx.amount.toLocaleString() : tx.amount} {tx.asset || tx.token}
                    </td>
                    <td className="py-4">
                      <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] uppercase font-bold rounded-full">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ icon: Icon, title, value, color, bg }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bg} ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <p className="text-xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
    </div>
  );
}
