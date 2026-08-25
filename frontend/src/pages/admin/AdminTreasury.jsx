import React, { useState, useEffect } from 'react';
import { Landmark, ArrowRightLeft, Search, Clock, DollarSign, Wallet } from 'lucide-react';
import { useWeb3 } from '../../context/Web3Context';

export default function AdminTreasury() {
  const { account, signMessage } = useWeb3();
  const [grantType, setGrantType] = useState('CTK'); // 'CTK' or 'HBAR'
  const [history, setHistory] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/teams`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTeams(data);
      })
      .catch(console.error);
  }, []);

  const fetchHistory = () => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/transactions`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setHistory(data);
      })
      .catch(console.error);
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!account) return alert("Please connect Admin wallet first!");
    
    const teamId = e.target.teamId.value;
    const amount = e.target.amount.value;
    
    if (!teamId) return alert('Select a valid team.');

    try {
      setLoading(true);
      // Simulate Web3 Signature to generate a hash
      const hashData = await signMessage(`Admin Grant: ${amount} ${grantType} to Team ${teamId}`);
      if (!hashData) {
        setLoading(false);
        return alert('Signature rejected.');
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/admin/fund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId,
          amount,
          asset: grantType,
          hash: hashData.substring(0, 42),
          sender: account,
          gasFee: 0.001
        })
      });

      const data = await res.json();
      if (res.ok) {
        alert(`Successfully funded ${amount} ${grantType}!`);
        e.target.reset();
        fetchHistory();
      } else {
        alert(`Funding failed: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert('Transaction Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Treasury Management</h2>
        <p className="text-slate-500">Distribute grants, manage global reserves, and view transaction history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Transfer Panel */}
        <div className="lg:col-span-1 flex flex-col gap-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-4">
              <ArrowRightLeft size={20} className="text-blue-600" />
              <h3 className="font-bold text-slate-900 text-lg">Issue Grant</h3>
            </div>

            <form onSubmit={handleTransfer}>
              <div className="mb-5">
                <label className="block mb-2 text-slate-700 font-medium text-sm">Asset Type</label>
                <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
                  <button type="button" onClick={() => setGrantType('CTK')} className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${grantType === 'CTK' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                    CTK Token
                  </button>
                  <button type="button" onClick={() => setGrantType('HBAR')} className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${grantType === 'HBAR' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                    HBAR (Native)
                  </button>
                </div>
              </div>

              <div className="mb-5">
                <label className="block mb-2 text-slate-700 font-medium text-sm">Recipient Nation</label>
                <select name="teamId" className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm" required>
                  <option value="">-- Select Team --</option>
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block mb-2 text-slate-700 font-medium text-sm">Amount</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign size={16} className="text-slate-400" />
                  </div>
                  <input name="amount" type="number" step="any" className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 text-sm" placeholder="1000" required />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-slate-400 text-sm font-semibold">{grantType}</span>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm flex justify-center items-center gap-2 disabled:opacity-50">
                <Wallet size={18} /> {loading ? 'Processing...' : 'Sign & Transfer'}
              </button>
            </form>
          </div>
        </div>

        {/* History Panel */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-slate-400" />
              <h3 className="font-bold text-slate-800 text-lg">Transfer History</h3>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input type="text" placeholder="Search TxID..." className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            </div>
          </div>
          
          <div className="overflow-x-auto p-5">
            <table className="w-full text-left text-sm text-slate-600">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                  <th className="pb-3 font-semibold">TxID</th>
                  <th className="pb-3 font-semibold">Sender</th>
                  <th className="pb-3 font-semibold">Receiver</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Time</th>
                  <th className="pb-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((tx, i) => (
                  <tr key={tx.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-4 font-mono text-[10px] text-slate-500 truncate max-w-[100px]">{tx.hash || tx.id}</td>
                    <td className="py-4 font-medium text-slate-700 text-xs truncate max-w-[80px]">{tx.sender}</td>
                    <td className="py-4 font-medium text-slate-900">{tx.receiver}</td>
                    <td className="py-4">
                      <span className={`font-bold ${tx.asset === 'CTK' ? 'text-blue-600' : 'text-indigo-600'}`}>
                        {Number(tx.amount || 0).toLocaleString()} {tx.asset}
                      </span>
                    </td>
                    <td className="py-4 text-xs text-slate-400 uppercase">{new Date(tx.createdAt).toLocaleTimeString()}</td>
                    <td className="py-4 text-right">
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
