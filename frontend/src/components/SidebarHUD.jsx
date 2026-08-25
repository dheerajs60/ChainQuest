import React from 'react';
import { motion } from 'framer-motion';
import { Users, Landmark, Coins, Zap, Droplet, Smile, Shield, Wheat, Briefcase, Clock, Bell, CloudFog, Map, LogOut } from 'lucide-react';

export default function SidebarHUD({ gameState, account, connectWallet, disconnectWallet, isConnecting }) {
  if (!gameState) return null;

  const demoMetrics = [
    { icon: Users, label: 'Population', value: gameState.population?.toLocaleString() || '0', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { icon: Briefcase, label: 'Employment', value: `${(gameState.employment || 85)}%`, color: 'text-slate-300', bg: 'bg-slate-500/10' },
    { icon: Smile, label: 'Happiness', value: `${Math.floor(gameState.satisfaction || 75)}%`, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  ];

  const ecoMetrics = [
    { icon: Landmark, label: 'Treasury', value: `$${(gameState.treasury || 0).toLocaleString()}`, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { icon: Shield, label: 'CTK', value: (gameState.ctkBalance || 0).toLocaleString(), color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { icon: Coins, label: 'HBAR', value: '1,250', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  ];

  const resMetrics = [
    { icon: Wheat, label: 'Food', value: (gameState.food || 1000).toLocaleString(), color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { icon: Zap, label: 'Power', value: '100%', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { icon: Droplet, label: 'Water', value: '98%', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { icon: Map, label: 'Transport', value: `${(gameState.transportEfficiency || 100)}%`, color: 'text-slate-300', bg: 'bg-slate-500/10' },
    { icon: CloudFog, label: 'Pollution', value: (gameState.pollution || 0).toLocaleString(), color: (gameState.pollution > 100 ? 'text-red-400' : 'text-slate-400'), bg: 'bg-slate-500/10' },
  ];

  const MetricGroup = ({ title, metrics }) => (
    <div className="mb-6">
      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">{title}</h3>
      <div className="flex flex-col gap-2">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <div key={idx} className="flex items-center justify-between group cursor-default p-2 rounded-xl hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${m.bg} ${m.color} group-hover:scale-110 transition-transform`}>
                  <Icon size={16} />
                </div>
                <span className="text-xs font-semibold text-slate-300">{m.label}</span>
              </div>
              <span className={`text-sm font-bold ${m.color}`}>{m.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="absolute top-0 right-0 h-full w-72 z-40 bg-[#0F172A]/90 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col pointer-events-auto overflow-y-auto"
    >
      {/* Header / Wallet */}
      <div className="p-6 border-b border-white/5 flex flex-col gap-4 sticky top-0 bg-[#0F172A]/90 backdrop-blur-xl z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-black text-white tracking-tight">CHAIN<span className="text-emerald-400">QUEST</span></h1>
          <button className="relative p-2 rounded-full hover:bg-white/10 transition-colors">
            <Bell size={18} className="text-slate-300" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
        </div>

        {/* Level Progress */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">Level {gameState.level || 1}</span>
            <span className="text-[10px] font-bold text-slate-400">{gameState.xp || 0} / {gameState.level * 5000} XP</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-amber-500 to-amber-300" 
              style={{ width: `${Math.min(100, ((gameState.xp || 0) / (gameState.level * 5000)) * 100)}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Metrics Content */}
      <div className="flex-1 p-4 overflow-y-auto pb-24">
        <MetricGroup title="Demographics" metrics={demoMetrics} />
        <MetricGroup title="Economy" metrics={ecoMetrics} />
        <MetricGroup title="Resources & Infra" metrics={resMetrics} />
      </div>

      {/* Footer / Wallet */}
      <div className="absolute bottom-0 w-full p-4 border-t border-white/5 bg-[#0F172A]/95 mt-auto">
        {account ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center relative">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse absolute bottom-0 right-0 border border-[#0F172A]" />
                  <span className="text-emerald-400 text-[10px] font-bold">W3</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">Connected</span>
                  <span className="text-xs text-white font-mono">{account.substring(0,6)}...{account.substring(account.length-4)}</span>
                </div>
              </div>
              <button 
                onClick={disconnectWallet}
                className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Disconnect Wallet"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={connectWallet} 
            disabled={isConnecting}
            className="w-full p-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
          >
            {isConnecting ? 'Connecting...' : 'Connect Wallet'}
          </button>
        )}
      </div>
    </motion.div>
  );
}
