import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { Web3Provider } from './context/Web3Context';
import { Toaster } from 'react-hot-toast';

import Login from './pages/Login';
import CityBuilder from './pages/CityBuilder';
import AdminLayout from './components/AdminLayout';
import PMLayout from './components/PMLayout';

import AdminOverview from './pages/admin/AdminOverview';
import AdminNations from './pages/admin/AdminNations';
import AdminTreasury from './pages/admin/AdminTreasury';
import AdminCrisis from './pages/admin/AdminCrisis';
import AdminGovernance from './pages/admin/AdminGovernance';

import Economy from './pages/Economy';
import Market from './pages/Market';
import Projects from './pages/Projects';
import Research from './pages/Research';
import WorldMap from './pages/WorldMap';
import Leaderboard from './pages/Leaderboard';
import Cabinet from './pages/Cabinet';
import Approvals from './pages/Approvals';

// Placeholder Pages for Admin
const PlaceholderPage = ({ title }) => (
  <div className="max-w-4xl mx-auto m-8 p-8 bg-white rounded-xl shadow-sm border border-slate-200 text-center">
    <h2 className="text-2xl font-bold text-blue-600 mb-4">{title}</h2>
    <p className="text-slate-600 text-lg">This module is currently under construction by the development team.</p>
  </div>
);

// Protected Route Wrapper for PMs
const ProtectedRoutePM = ({ children }) => {
  const role = localStorage.getItem('chainquest_role');
  const teamId = localStorage.getItem('chainquest_team_id');
  if (role !== 'pm' || !teamId) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Protected Route Wrapper for Admins
const ProtectedRouteAdmin = ({ children }) => {
  const role = localStorage.getItem('chainquest_role');
  if (role !== 'admin') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Web3Provider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRouteAdmin><AdminLayout /></ProtectedRouteAdmin>}>
            <Route index element={<AdminOverview />} />
            <Route path="nations" element={<AdminNations />} />
            <Route path="treasury" element={<AdminTreasury />} />
            <Route path="crisis" element={<AdminCrisis />} />
            <Route path="governance" element={<AdminGovernance />} />
          </Route>

          {/* PM / Governance Committee Routes */}
          <Route path="/pm" element={<ProtectedRoutePM><PMLayout /></ProtectedRoutePM>}>
            <Route index element={<Navigate to="/pm/city" replace />} />
            <Route path="country" element={<PlaceholderPage title="Country Overview" />} />
            <Route path="cabinet" element={<Cabinet />} />
            <Route path="approvals" element={<Approvals />} />
            <Route path="city" element={<CityBuilder />} />
            <Route path="economy" element={<Economy />} />
            <Route path="market" element={<Market />} />
            <Route path="projects" element={<Projects />} />
            <Route path="research" element={<Research />} />
            <Route path="diplomacy" element={<WorldMap />} />
            <Route path="leaderboard" element={<Leaderboard />} />
          </Route>

        </Routes>
        <Toaster position="top-right" />
      </Router>
    </Web3Provider>
  );
}

export default App;
