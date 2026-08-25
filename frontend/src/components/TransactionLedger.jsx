import React, { useState, useEffect } from 'react';
import { Activity, ChevronDown, ChevronUp, Link as LinkIcon, CheckCircle2, Clock, XCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TransactionLedger() {
  const [transactions, setTransactions] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const teamId = localStorage.getItem('chainquest_team_id');

  const fetchTransactions = async () => {
    if (!teamId) return;
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/economy/transactions/${teamId}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTransactions();
    const interval = setInterval(fetchTransactions, 5000); // Polling for async updates
    return () => clearInterval(interval);
  }, [teamId]);

  return (
    <div className="relative">
      {/* Header Button */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-medium text-xs transition-colors ${isExpanded ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
      >
        <Activity size={16} className={transactions.length > 0 ? "text-[#7C3AED]" : ""} />
        Ledger 
        {transactions.length > 0 && (
          <span className="bg-[#7C3AED] text-white rounded-full px-1.5 py-0.5 text-[10px] ml-1">
            {transactions.length}
          </span>
        )}
      </button>

      {/* Dropdown Body */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-[calc(100%+0.5rem)] right-0 w-80 bg-[#1E293B] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            <div className="p-3 border-b border-white/5 bg-white/5 flex justify-between items-center">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2"><Activity size={14}/> Transaction History</h3>
              <button onClick={() => setIsExpanded(false)} className="text-slate-400 hover:text-white"><ChevronUp size={16}/></button>
            </div>
            
            <div className="p-2 max-h-[300px] overflow-y-auto no-scrollbar flex flex-col gap-2">
              {transactions.length === 0 ? (
                <div className="text-center text-slate-500 text-xs py-6">
                  No transactions yet. Start building!
                </div>
              ) : (
                transactions.map((tx, idx) => (
                  <div key={idx} className="p-3 bg-[#0F172A] rounded-xl border border-white/5 text-xs flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-300 capitalize">{tx.type} - {tx.asset}</span>
                      <span className={`flex items-center gap-1 font-medium ${tx.status === 'CONFIRMED' ? 'text-emerald-400' : tx.status === 'FAILED' ? 'text-red-400' : 'text-amber-400'}`}>
                        {tx.status === 'CONFIRMED' ? <CheckCircle2 size={12} /> : tx.status === 'FAILED' ? <XCircle size={12} /> : <RefreshCw size={12} className="animate-spin" />}
                        {tx.status}
                      </span>
                    </div>
                    <div className="text-slate-400 flex items-center justify-between gap-1">
                      <span>Amount: <strong className="text-white">{tx.amount.toLocaleString()}</strong></span>
                      {tx.gasFee > 0 && <span className="text-[10px] text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">Gas: {tx.gasFee} ℏ</span>}
                    </div>
                    <div className="text-slate-400 flex items-center gap-1">
                      Hash: 
                      {tx.hash ? (
                        <a 
                          href={`https://hashscan.io/testnet/transaction/${tx.hash}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[#2563EB] hover:text-[#3B82F6] flex items-center gap-1 font-mono truncate"
                        >
                          {tx.hash.substring(0, 16)}... <LinkIcon size={10} />
                        </a>
                      ) : (
                        <span className="font-mono text-slate-500">Processing...</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
