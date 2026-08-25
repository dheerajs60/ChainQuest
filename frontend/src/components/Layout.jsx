import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { 
  Globe, Building2, Map, Users, TrendingUp, 
  ShoppingCart, Hammer, FlaskConical, Handshake, 
  AlertTriangle, Trophy
} from 'lucide-react';
import '../styles/global.css';

const Layout = () => {
  const location = useLocation();
  const isCityView = location.pathname.startsWith('/city');

  const navItems = [
    { name: 'WORLD', path: '/world', icon: Globe },
    { name: 'COUNTRY', path: '/country', icon: Building2 },
    { name: 'CITY', path: '/city', icon: Map },
    { name: 'GOVERNMENT', path: '/government', icon: Users },
    { name: 'ECONOMY', path: '/economy', icon: TrendingUp },
    { name: 'MARKET', path: '/market', icon: ShoppingCart },
    { name: 'PROJECTS', path: '/projects', icon: Hammer },
    { name: 'RESEARCH', path: '/research', icon: FlaskConical },
    { name: 'DIPLOMACY', path: '/diplomacy', icon: Handshake },
    { name: 'CRISIS', path: '/crisis', icon: AlertTriangle },
    { name: 'LEADERBOARD', path: '/leaderboard', icon: Trophy },
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2 style={{ fontFamily: 'var(--font-heading)' }}>ChainQuest</h2>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink 
                key={item.name} 
                to={item.path} 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon className="nav-icon" />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      
      <main className="main-content">
        {!isCityView && (
          <header className="topbar">
            <div>Team: <strong>New Atlantis</strong> | PM: <strong>Dheeraj</strong></div>
            <div>Treasury: <strong>$5,000,000</strong> | CTK: <strong>1,200</strong></div>
          </header>
        )}
        <div className={`page-content ${isCityView ? 'full-bleed' : ''}`}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
