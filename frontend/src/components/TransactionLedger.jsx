import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Activity, ChevronDown, ChevronUp, Link as LinkIcon, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TransactionLedger() {
  const { transactions } = useWeb3();
  const [isExpanded, setIsExpanded] = useState(false);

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
                      <span className="font-semibold text-slate-300 capitalize">{tx.type}</span>
                      <span className={`flex items-center gap-1 font-medium ${tx.status === 'confirmed' ? 'text-emerald-400' : tx.status === 'failed' ? 'text-red-400' : 'text-amber-400'}`}>
                        {tx.status === 'confirmed' ? <CheckCircle2 size={12} /> : tx.status === 'failed' ? <XCircle size={12} /> : <Clock size={12} />}
                        {tx.status}
                      </span>
                    </div>
                    <div className="text-slate-400 flex items-center gap-1">
                      Hash: 
                      <a 
                        href={`https://hashscan.io/testnet/transaction/${tx.hash}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-[#2563EB] hover:text-[#3B82F6] flex items-center gap-1 ml-1"
                      >
                        {tx.hash.substring(0, 10)}... <LinkIcon size={10} />
                      </a>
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
