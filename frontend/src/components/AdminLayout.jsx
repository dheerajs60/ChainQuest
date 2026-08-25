import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { 
  Shield, Globe, Landmark, AlertTriangle, Users, Wallet, LogOut
} from 'lucide-react';
import { useWeb3 } from '../context/Web3Context';
import '../styles/global.css';

const AdminLayout = () => {
  const location = useLocation();
  const { account, balance } = useWeb3();

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: Shield },
    { name: 'Nations', path: '/admin/nations', icon: Globe },
    { name: 'Treasury', path: '/admin/treasury', icon: Landmark },
    { name: 'Crisis Center', path: '/admin/crisis', icon: AlertTriangle },
    { name: 'Governance', path: '/admin/governance', icon: Users },
  ];

  return (
    <div className="admin-app-container">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div>
            <div className="text-xs font-bold tracking-widest text-blue-400 uppercase">ChainQuest</div>
            <h2 className="text-xl font-bold text-white tracking-tight">Admin Portal</h2>
          </div>
        </div>
        <nav className="admin-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            
            return (
              <NavLink 
                key={item.name} 
                to={item.path} 
                className={`admin-nav-link ${isActive ? 'active' : ''}`}
                end={item.path === '/admin'}
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800 bg-slate-900">
          <div className="text-xs text-slate-400 mb-3">Role: <strong className="text-white">Global Administrator</strong></div>
          <button 
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors text-sm font-medium border border-slate-700"
            onClick={() => { localStorage.removeItem('chainquest_role'); window.location.href='/login'; }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
      
      <main className="admin-main-content">
        <header className="admin-topbar">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Admin Portal</h1>
            <p className="text-sm text-slate-500 font-medium">Global Administration</p>
          </div>
          
          <div className="flex items-center gap-4">
            {account ? (
              <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-600">
                  <Wallet size={16} />
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Admin Wallet</div>
                  <div className="font-mono text-sm font-semibold text-slate-900">
                    {account.substring(0,6)}...{account.substring(38)}
                  </div>
                </div>
                <div className="h-8 w-px bg-slate-200 mx-1"></div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">HBAR Balance</div>
                  <div className="text-sm font-bold text-slate-900">{parseFloat(balance).toFixed(4)} HBAR</div>
                </div>
              </div>
            ) : (
              <div className="px-4 py-2 bg-slate-100 rounded-lg border border-slate-200 text-sm font-medium text-slate-500">
                Wallet Not Connected
              </div>
            )}
          </div>
        </header>
        <div className="admin-page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
