import React, { useState, useEffect } from 'react';
import { FileCheck, CheckCircle2, XCircle, Search, Clock, FileWarning } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

export default function Approvals() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const role = localStorage.getItem('chainquest_cabinet_role') || 'PM';
  const { gameState } = useGameState(teamId);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // In a real app, this would fetch from /api/transactions?status=Pending&teamId=X
  useEffect(() => {
    // Mocking pending approvals for the MVP showcase
    setTimeout(() => {
      setTransactions([
        { id: 'tx-1', type: 'Market Purchase', requesterRole: 'FINANCE', amount: 50000000, asset: 'CTK', reason: 'Purchase 500,000 Food to prevent starvation.', status: 'PENDING', target: 'Global Market', date: new Date().toISOString() },
        { id: 'tx-2', type: 'Policy Activation', requesterRole: 'PM', amount: 10000000, asset: 'CTK', reason: 'Activate Universal Healthcare', status: 'DRAFT', target: 'National Policy', date: new Date().toISOString() },
        { id: 'tx-3', type: 'Infrastructure Grant', requesterRole: 'INFRASTRUCTURE', amount: 200000000, asset: 'CTK', reason: 'Fund National Railway Mega Project', status: 'PENDING', target: 'Mega Projects Fund', date: new Date().toISOString() },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleApprove = (id) => {
    if (role !== 'PM') return alert('Only the Prime Minister can approve large transactions.');
    setTransactions(prev => prev.filter(t => t.id !== id));
    // Here we would call the backend to approve and execute
  };

  const handleReject = (id) => {
    if (role !== 'PM') return alert('Only the Prime Minister can reject large transactions.');
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <FileCheck size={32} className="text-[#2563EB]" /> Transaction Approval Center
        </h1>
        <p className="text-slate-600 mt-2 text-lg">Review and authorize major government transactions and policies.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Search approvals..." className="pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm w-64 focus:outline-none focus:border-blue-500" />
            </div>
            <select className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 outline-none">
              <option>Status: Pending</option>
              <option>Status: Draft</option>
              <option>Status: Approved</option>
            </select>
          </div>
          <div className="text-sm font-semibold text-slate-500">
            {transactions.length} Pending Actions
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                <th className="p-4 pl-6">Transaction</th>
                <th className="p-4">Requester</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Target</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-4 pl-6">
                    <div className="font-bold text-slate-900">{tx.type}</div>
                    <div className="text-xs text-slate-500 mt-1 max-w-xs truncate" title={tx.reason}>{tx.reason}</div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-700 text-xs font-bold">
                      {tx.requesterRole}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{tx.amount.toLocaleString()} {tx.asset}</div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-slate-600 font-medium">{tx.target}</span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                      tx.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {tx.status === 'PENDING' ? <Clock size={12}/> : <FileWarning size={12}/>}
                      {tx.status}
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right">
                     {role === 'PM' && tx.status === 'PENDING' ? (
                       <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => handleApprove(tx.id)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Approve">
                           <CheckCircle2 size={20} />
                         </button>
                         <button onClick={() => handleReject(tx.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Reject">
                           <XCircle size={20} />
                         </button>
                       </div>
                     ) : (
                       <span className="text-xs text-slate-400 font-medium italic">PM Approval Required</span>
                     )}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500 font-medium">
                    No pending approvals.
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
