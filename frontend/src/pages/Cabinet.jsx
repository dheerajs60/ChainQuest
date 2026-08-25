import React, { useState, useEffect } from 'react';
import { Users, UserPlus, X, Globe, UserRound, CheckCircle2, FileCheck, Handshake, ShieldAlert, ShoppingCart, Zap, Microscope, HeartPulse, Building2 } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

export default function Cabinet() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const role = localStorage.getItem('chainquest_cabinet_role');
  const { gameState } = useGameState(teamId);
  
  const [members, setMembers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', email: '', password: '', role: 'FINANCE_MINISTER' });

  const fetchMembers = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/cabinet/${teamId}`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [teamId]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/cabinet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newMember, teamId })
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewMember({ name: '', email: '', password: '', role: 'FINANCE_MINISTER' });
        fetchMembers();
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const roles = [
    { id: 'FINANCE_MINISTER', name: 'Finance Minister', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { id: 'INFRASTRUCTURE_MINISTER', name: 'Infrastructure Minister', icon: FileCheck, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 'FOREIGN_MINISTER', name: 'Foreign Minister', icon: Handshake, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'DEFENSE_MINISTER', name: 'Defense Minister', icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
    { id: 'TRADE_MINISTER', name: 'Trade Minister', icon: ShoppingCart, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'ENERGY_MINISTER', name: 'Energy Minister', icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-50' },
    { id: 'RESEARCH_MINISTER', name: 'Research Minister', icon: Microscope, color: 'text-cyan-600', bg: 'bg-cyan-50' },
    { id: 'HEALTH_MINISTER', name: 'Health Minister', icon: HeartPulse, color: 'text-pink-600', bg: 'bg-pink-50' },
    { id: 'INTERIOR_MINISTER', name: 'Interior Minister', icon: Building2, color: 'text-indigo-600', bg: 'bg-indigo-50' }
  ];

  return (
    <div className="max-w-6xl mx-auto relative pb-24">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Users size={32} className="text-[#2563EB]" /> National Cabinet
          </h1>
          <p className="text-slate-600 mt-2 text-lg">Manage your government branches and delegate authority.</p>
        </div>
        {role === 'PM' && (
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors">
            <UserPlus size={18} /> Add Minister
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {roles.map(r => {
          const Icon = r.icon;
          const activeUser = members.find(m => m.role === r.id);
            
          return (
            <div key={r.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${r.bg}`}>
                  <Icon size={24} className={r.color} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{r.name}</h3>
                  {activeUser ? (
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-xs font-bold text-emerald-600">{activeUser.name}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                      <span className="text-xs font-semibold text-slate-500">Vacant</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900">Appoint Minister</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <form onSubmit={handleAddMember} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                <input required type="text" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500" placeholder="e.g. John Doe" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email (Login ID)</label>
                <input required type="email" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500" placeholder="john@republic.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                <input required type="password" value={newMember.password} onChange={e => setNewMember({...newMember, password: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Cabinet Position</label>
                <select value={newMember.role} onChange={e => setNewMember({...newMember, role: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-blue-500 bg-white">
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-sm transition-colors">
                Appoint Minister
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
