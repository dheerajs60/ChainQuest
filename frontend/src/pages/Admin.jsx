import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Shield, Wallet, AlertTriangle, Send, Landmark, BadgeAlert, Users } from 'lucide-react';
import '../styles/global.css';

export default function AdminDashboard() {
  const { account, balance, isConnecting, connectWallet, TREASURY_WALLET } = useWeb3();
  
  const [pmWallet, setPmWallet] = useState('0x...');
  const [fmWallet, setFmWallet] = useState('0x...');
  
  const [grantAmount, setGrantAmount] = useState('');
  const [grantRecipient, setGrantRecipient] = useState('');
  
  const [loanAmount, setLoanAmount] = useState('');
  const [loanTeam, setLoanTeam] = useState('AlphaTeam');

  const [teams, setTeams] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/teams`)
      .then(res => res.json())
      .then(data => setTeams(data))
      .catch(err => console.error("Failed to load teams", err));
  }, []);

  const handleGrant = (e) => {
    e.preventDefault();
    if (!account) return alert("Please connect wallet first!");
    alert(`Initiating Web3 Transfer of ${grantAmount} CTK to ${grantRecipient}... (Simulated)`);
  };

  const handleLoan = (e) => {
    e.preventDefault();
    if (!account) return alert("Please connect wallet first!");
    alert(`Initiating IMF Loan of $${loanAmount} to ${loanTeam}...`);
  };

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
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <Shield size={32} className="text-blue-600" /> 
          Governance & Admin Dashboard
        </h1>
        
        {account ? (
          <div className="flex items-center gap-4 px-6 py-3 bg-white rounded-full shadow-sm border border-slate-200">
            <Wallet size={20} className="text-emerald-500"/>
            <div>
              <div className="text-xs text-slate-500 font-semibold uppercase">Admin Wallet</div>
              <div className="font-mono font-semibold text-slate-900">{account.substring(0,6)}...{account.substring(38)}</div>
            </div>
            <div className="border-l border-slate-200 pl-4">
              <div className="text-xs text-slate-500 font-semibold uppercase">Balance</div>
              <div className="font-semibold text-slate-900">{parseFloat(balance).toFixed(4)} HBAR</div>
            </div>
          </div>
        ) : (
          <button 
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed" 
            onClick={connectWallet} 
            disabled={isConnecting}
          >
            {isConnecting ? 'Connecting...' : 'Connect MetaMask (Admin)'}
          </button>
        )}
      </div>

      {/* Registered Nations Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-4">
          <Users size={20} className="text-blue-600"/> Registered Nations
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3 px-4 font-semibold">Team / Nation</th>
                <th className="py-3 px-4 font-semibold">Population</th>
                <th className="py-3 px-4 font-semibold">GDP</th>
                <th className="py-3 px-4 font-semibold">Treasury</th>
                <th className="py-3 px-4 font-semibold">Approval Rating</th>
              </tr>
            </thead>
            <tbody>
              {teams.map(t => (
                <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900">{t.country?.[0]?.name || t.name}</td>
                  <td className="py-3 px-4">{t.country?.[0]?.population?.toLocaleString() || 0}</td>
                  <td className="py-3 px-4 text-emerald-600 font-medium">${t.country?.[0]?.gdp?.toLocaleString() || 0}</td>
                  <td className="py-3 px-4 text-emerald-600 font-medium">${t.country?.[0]?.treasury?.toLocaleString() || 0}</td>
                  <td className="py-3 px-4">{t.country?.[0]?.satisfaction || 0}%</td>
                </tr>
              ))}
              {teams.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-slate-500">No nations registered yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column */}
        <div className="flex flex-col gap-8">
          
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-2">
              <Landmark size={20} className="text-blue-600"/> Create New Nation
            </h2>
            <p className="text-slate-600 mb-6 text-sm">Initialize a new country (PM Account) and assign starting treasury credits.</p>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              const teamName = e.target.teamName.value;
              const password = e.target.password.value;
              const startingTreasury = e.target.startingTreasury.value;
              
              try {
                const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/register`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ teamName, password, startingTreasury })
                });
                const data = await res.json();
                if (res.ok) alert(`Success! Created ${teamName} with $${startingTreasury} starting credits.`);
                else alert(data.error);
                e.target.reset();
              } catch (err) {
                alert('Error creating team');
              }
            }}>
              <div className="mb-5">
                <label className="block mb-2 text-slate-900 font-medium text-sm">Nation / Team Name</label>
                <input name="teamName" type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" placeholder="e.g. Omega Republic" required />
              </div>
              <div className="mb-5">
                <label className="block mb-2 text-slate-900 font-medium text-sm">PM Password</label>
                <input name="password" type="password" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" placeholder="Temporary password" required />
              </div>
              <div className="mb-6">
                <label className="block mb-2 text-slate-900 font-medium text-sm">Starting Treasury ($)</label>
                <input name="startingTreasury" type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" defaultValue="5000000" required />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm">Initialize Nation</button>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-2">
              <Shield size={20} className="text-blue-600"/> Role Wallet Mapping
            </h2>
            <p className="text-slate-600 mb-6 text-sm">Map Ethereum/Hedera addresses to key government roles.</p>
            
            <div className="mb-5">
              <label className="block mb-2 text-slate-900 font-medium text-sm">Prime Minister (PM)</label>
              <div className="flex gap-2">
                <input type="text" className="flex-1 px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" value={pmWallet} onChange={e => setPmWallet(e.target.value)} />
                <button className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold py-2 px-4 rounded-lg transition-colors">Update</button>
              </div>
            </div>
            
            <div>
              <label className="block mb-2 text-slate-900 font-medium text-sm">Minister of Finance (FM)</label>
              <div className="flex gap-2">
                <input type="text" className="flex-1 px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" value={fmWallet} onChange={e => setFmWallet(e.target.value)} />
                <button className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold py-2 px-4 rounded-lg transition-colors">Update</button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-8">
          
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-2">
              <Send size={20} className="text-blue-600"/> Treasury Grants & Transfers
            </h2>
            <p className="text-slate-600 mb-6 text-sm">Issue CTK or HBAR grants to specific teams.</p>
            
            <form onSubmit={handleGrant}>
              <div className="mb-5">
                <label className="block mb-2 text-slate-900 font-medium text-sm">Recipient Wallet</label>
                <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" placeholder="0x..." value={grantRecipient} onChange={e => setGrantRecipient(e.target.value)} required />
              </div>
              <div className="mb-6">
                <label className="block mb-2 text-slate-900 font-medium text-sm">Amount (CTK)</label>
                <input type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" placeholder="1000" value={grantAmount} onChange={e => setGrantAmount(e.target.value)} required />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm">Sign & Transfer</button>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-2">
              <Landmark size={20} className="text-blue-600"/> IMF Loans
            </h2>
            <p className="text-slate-600 mb-6 text-sm">Approve fiat/treasury loans to struggling nations.</p>
            
            <form onSubmit={handleLoan}>
              <div className="mb-5">
                <label className="block mb-2 text-slate-900 font-medium text-sm">Target Team</label>
                <select className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" value={loanTeam} onChange={e => setLoanTeam(e.target.value)}>
                  <option value="AlphaTeam">AlphaTeam Republic</option>
                  <option value="BetaTeam">BetaTeam Nation</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block mb-2 text-slate-900 font-medium text-sm">Loan Amount (USD)</label>
                <input type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900" placeholder="500000" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} required />
              </div>
              <button type="submit" className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold py-2.5 rounded-lg transition-colors">Approve Loan</button>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-red-500 p-6">
            <h2 className="text-xl font-semibold text-red-500 flex items-center gap-2 mb-2">
              <BadgeAlert size={20}/> Crisis Management Center
            </h2>
            <p className="text-slate-600 mb-6 text-sm">Manually trigger global ML-driven crises.</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2.5 px-4 rounded-lg border border-red-200 transition-colors" onClick={() => triggerCrisis('Global Pandemic')}>
                <AlertTriangle size={16} /> Global Pandemic
              </button>
              <button className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2.5 px-4 rounded-lg border border-red-200 transition-colors" onClick={() => triggerCrisis('Economic Crash')}>
                <AlertTriangle size={16} /> Economic Crash
              </button>
              <button className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2.5 px-4 rounded-lg border border-red-200 transition-colors" onClick={() => triggerCrisis('Natural Disaster')}>
                <AlertTriangle size={16} /> Natural Disaster
              </button>
              <button className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2.5 px-4 rounded-lg border border-red-200 transition-colors" onClick={() => triggerCrisis('Labor Strike')}>
                <AlertTriangle size={16} /> Labor Strike
              </button>
            </div>
            
            <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-100">
              <div className="font-bold text-red-600 mb-1">ML Crisis Engine Status: Offline</div>
              <div className="text-sm text-red-500 leading-relaxed">The Machine Learning crisis predictor is currently idle. Click above to manually override and force an event.</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
