import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, Map, TrendingUp, 
  ShoppingCart, Hammer, FlaskConical, Handshake, 
  Trophy, LogOut, ChevronLeft, ChevronRight, Hexagon, Users, FileCheck
} from 'lucide-react';
import '../styles/global.css';
import { useGameState } from '../hooks/useGameState';
import { useWeb3 } from '../context/Web3Context';

const PMLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isCityView = location.pathname.startsWith('/pm/city');
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const teamId = localStorage.getItem('chainquest_team_id');
  const cabinetRole = localStorage.getItem('chainquest_cabinet_role') || 'PM';
  const { gameState } = useGameState(teamId);
  const { account, isConnecting, connectWallet, signMessage } = useWeb3();
  const [walletStatus, setWalletStatus] = useState('Unverified');

  const rolePermissions = {
    'PM': ['CABINET', 'APPROVALS', 'COUNTRY', 'CITY', 'ECONOMY', 'MARKET', 'PROJECTS', 'RESEARCH', 'DIPLOMACY', 'LEADERBOARD'],
    'FINANCE_MINISTER': ['ECONOMY', 'MARKET', 'LEADERBOARD'],
    'INFRASTRUCTURE_MINISTER': ['CITY', 'PROJECTS', 'LEADERBOARD'],
    'FOREIGN_MINISTER': ['DIPLOMACY', 'LEADERBOARD'],
    'DEFENSE_MINISTER': ['CITY', 'DIPLOMACY', 'LEADERBOARD'],
    'TRADE_MINISTER': ['MARKET', 'DIPLOMACY', 'LEADERBOARD'],
    'ENERGY_MINISTER': ['CITY', 'ECONOMY', 'LEADERBOARD'],
    'RESEARCH_MINISTER': ['RESEARCH', 'LEADERBOARD'],
    'HEALTH_MINISTER': ['CITY', 'ECONOMY', 'LEADERBOARD'],
    'INTERIOR_MINISTER': ['COUNTRY', 'CITY', 'ECONOMY', 'LEADERBOARD']
  };

  const allowedTabs = rolePermissions[cabinetRole] || rolePermissions['PM'];

  useEffect(() => {
    if (!teamId) navigate('/login');
    
    // Route Protection Logic
    if (location.pathname !== '/pm') {
      const currentTabName = location.pathname.split('/pm/')[1]?.toUpperCase();
      // If the current tab name isn't in allowedTabs (and they aren't at root), redirect to first allowed tab
      if (currentTabName && !allowedTabs.includes(currentTabName)) {
        if (allowedTabs.length > 0) {
           navigate(`/pm/${allowedTabs[0].toLowerCase()}`);
        }
      }
    }

    // Fetch wallet status from DB
    if (teamId) {
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/team/${teamId}`)
        .then(res => res.json())
        .then(data => {
          if (data.walletStatus) setWalletStatus(data.walletStatus);
        })
        .catch(console.error);
    }
  }, [teamId, navigate]);

  const handleVerifyWallet = async () => {
    if (!account) return alert('Please connect a wallet first.');
    try {
      const signature = await signMessage(`Verify ChainQuest Wallet: ${account} for Team: ${teamId}`);
      if (signature) {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/mapWallet`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ teamId, walletAddress: account, signature })
        });
        const data = await res.json();
        if (res.ok) {
          setWalletStatus('Verified');
          alert('Wallet successfully mapped to your Nation!');
        } else {
          alert('Failed to map wallet: ' + data.error);
        }
      }
    } catch (err) {
      console.error(err);
      alert('Verification failed.');
    }
  };

  const allNavItems = [
    { name: 'CABINET', path: '/pm/cabinet', icon: Users },
    { name: 'APPROVALS', path: '/pm/approvals', icon: FileCheck },
    { name: 'COUNTRY', path: '/pm/country', icon: Building2 },
    { name: 'CITY', path: '/pm/city', icon: Map },
    { name: 'ECONOMY', path: '/pm/economy', icon: TrendingUp },
    { name: 'MARKET', path: '/pm/market', icon: ShoppingCart },
    { name: 'PROJECTS', path: '/pm/projects', icon: Hammer },
    { name: 'RESEARCH', path: '/pm/research', icon: FlaskConical },
    { name: 'DIPLOMACY', path: '/pm/diplomacy', icon: Handshake },
    { name: 'LEADERBOARD', path: '/pm/leaderboard', icon: Trophy },
  ];

  const navItems = allNavItems.filter(item => allowedTabs.includes(item.name));

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg-main text-slate-800">
      
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isCollapsed ? '80px' : '260px' }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="relative z-50 flex flex-col border-r border-white/10 bg-[#1E293B] shadow-2xl text-slate-200"
      >
        {/* Logo Header */}
        <div className="flex items-center h-16 px-6 border-b border-white/5">
          <Hexagon className="text-[#2563EB] shrink-0" size={24} />
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="ml-3 font-heading font-bold tracking-wider text-white whitespace-nowrap overflow-hidden"
              >
                CHAINQUEST
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <NavLink 
                key={item.name} 
                to={item.path} 
                className={`flex items-center px-3 py-3 rounded-xl transition-all duration-200 group ${isActive ? 'bg-[#2563EB]/15 text-[#2563EB]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
              >
                <div className="relative flex items-center justify-center shrink-0">
                  <Icon size={20} className={`transition-colors ${isActive ? 'text-[#2563EB]' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  {isActive && (
                    <motion.div 
                      layoutId="activeNavIndicator"
                      className="absolute -left-3 w-1 h-5 bg-[#2563EB] rounded-r-full"
                    />
                  )}
                </div>
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="ml-4 font-medium text-sm whitespace-nowrap"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-white/5 flex flex-col gap-2">
           <button 
             onClick={() => setIsCollapsed(!isCollapsed)}
             className="w-full flex justify-center py-2 text-slate-500 hover:text-white transition-colors"
           >
             {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
           </button>
           
           <button 
             onClick={() => { localStorage.removeItem('chainquest_role'); localStorage.removeItem('chainquest_team_id'); window.location.href='/login'; }}
             className={`flex items-center py-2 px-3 rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
           >
             <LogOut size={20} className="shrink-0" />
             <AnimatePresence>
                {!isCollapsed && (
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="ml-3 font-medium text-sm whitespace-nowrap overflow-hidden"
                  >
                    Disconnect
                  </motion.span>
                )}
              </AnimatePresence>
           </button>
        </div>
      </motion.aside>
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-bg-main">
        {!isCityView && (
          <header className="h-16 px-8 flex items-center justify-between border-b border-slate-200 bg-white/50 backdrop-blur-md">
            <div className="font-medium text-slate-800 flex items-center gap-2">
              <span className="text-[#2563EB] font-bold">{gameState?.teamName || 'Loading...'}</span>
              <span className="text-slate-400">|</span>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                Role: {cabinetRole}
              </span>
            </div>
            
            <div className="flex items-center gap-6 text-sm font-medium">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Treasury</span>
                <span className="text-emerald-600 font-bold">${(gameState?.treasury || 0).toLocaleString()}</span>
              </div>
              
              {walletStatus === 'Verified' ? (
                <div className="px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full text-xs font-bold flex items-center gap-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div> Verified Wallet
                </div>
              ) : account ? (
                <button onClick={handleVerifyWallet} className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm">
                  Verify {account.substring(0,6)}...
                </button>
              ) : (
                <button onClick={connectWallet} disabled={isConnecting} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm disabled:opacity-50">
                  {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </button>
              )}
            </div>
          </header>
        )}
        
        {/* Page Content Outlet */}
        <div className={`flex-1 relative ${!isCityView ? 'p-8 overflow-y-auto' : 'overflow-hidden'}`}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default PMLayout;
