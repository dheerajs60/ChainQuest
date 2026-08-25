import React, { useState, useEffect } from 'react';
import { Users, FileCheck, CheckCircle2, Handshake, Briefcase, UserRound, Globe, UserPlus, X } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

export default function Cabinet() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const role = localStorage.getItem('chainquest_cabinet_role') || 'PM';
  const { gameState } = useGameState(teamId);
  const [members, setMembers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', email: '', password: '', role: 'FINANCE' });

  const fetchMembers = () => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/cabinet/${teamId}`)
      .then(res => res.json())
      .then(data => setMembers(data))
      .catch(console.error);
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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      alert('Cabinet member created successfully.');
      setShowAddModal(false);
      setNewMember({ name: '', email: '', password: '', role: 'FINANCE' });
      fetchMembers();
    } catch (err) {
      alert(err.message);
    }
  };

  const roles = [
    { id: 'PM', name: 'Prime Minister', icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'FINANCE', name: 'Finance Minister', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { id: 'INFRASTRUCTURE', name: 'Minister of Infrastructure', icon: FileCheck, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 'DIPLOMACY', name: 'Minister of Foreign Affairs', icon: Handshake, color: 'text-blue-600', bg: 'bg-blue-50' }
  ];

  return (
    <div className="max-w-6xl mx-auto relative">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Users size={32} className="text-[#2563EB]" /> National Cabinet
          </h1>
          <p className="text-slate-600 mt-2 text-lg">Manage your government branches and monitor active administration.</p>
        </div>
        {role === 'PM' && (
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors">
            <UserPlus size={18} /> Add Member
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {roles.map(r => {
          const Icon = r.icon;
          const activeUser = r.id === 'PM' 
            ? { name: gameState?.teamName || 'PM' } 
            : members.find(m => m.role === r.id);
            
          return (
            <div key={r.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role.bg}`}>
                  <Icon size={24} className={role.color} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{role.name}</h3>
                  {activeUser ? (
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-xs font-bold text-emerald-600">{activeUser.name}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                      <span className="text-xs font-semibold text-slate-500">Unassigned / Vacant</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-auto space-y-3 border-t border-slate-100 pt-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Pending Approvals</span>
                  <span className="font-bold text-slate-700">0</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Recent Actions</span>
                  <span className="font-bold text-slate-700">12</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Globe size={20} className="text-blue-600" /> Cabinet Activity Log
          </h2>
          
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                  <UserRound size={20} className="text-slate-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-900">Finance Minister</span>
                    <span className="text-xs text-slate-500">2 mins ago</span>
                  </div>
                  <p className="text-sm text-slate-600">Drafted a proposal to purchase 100,000 Food from the Global Market.</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
           <h2 className="text-xl font-bold text-slate-900 mb-6">Government Status</h2>
           <div className="space-y-4">
             <div>
               <div className="text-sm text-slate-500 mb-1">Approval Rating</div>
               <div className="text-3xl font-bold text-emerald-600">{gameState?.satisfaction || 0}%</div>
             </div>
             <div className="pt-4 border-t border-slate-100">
               <div className="text-sm text-slate-500 mb-1">Treasury Balance</div>
               <div className="text-2xl font-bold text-slate-800">${(gameState?.treasury || 0).toLocaleString()}</div>
             </div>
           </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-900">Add Cabinet Member</h2>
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
                  <option value="FINANCE">Finance Minister</option>
                  <option value="INFRASTRUCTURE">Minister of Infrastructure</option>
                  <option value="DIPLOMACY">Minister of Foreign Affairs</option>
                </select>
              </div>
              <button type="submit" className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-sm transition-colors">
                Create Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
