import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Building2, KeyRound } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('login'); // 'login' or 'role_select'
  const [teamInfo, setTeamInfo] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.role === 'admin') {
        localStorage.setItem('chainquest_role', 'admin');
        navigate('/admin');
      } else if (data.role === 'PM') {
        localStorage.setItem('chainquest_role', 'pm');
        localStorage.setItem('chainquest_team_id', data.team.id);
        localStorage.setItem('chainquest_cabinet_role', 'PM');
        navigate('/pm/city');
      } else {
        // Logged in as a specific minister
        localStorage.setItem('chainquest_role', 'pm'); // Using pm route access for now
        localStorage.setItem('chainquest_team_id', data.team.id);
        localStorage.setItem('chainquest_cabinet_role', data.role);
        navigate('/pm/city');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-slate-50 font-sans p-4">
      <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-200 text-center">
        <div className="mb-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 border border-blue-100 shadow-sm">
            <Building2 size={40} className="text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 m-0 tracking-tight">ChainQuest</h1>
          <p className="text-slate-500 mt-2 font-medium">Global Simulator & City Builder</p>
        </div>

        {step === 'login' && (
        <form onSubmit={handleLogin} className="flex flex-col gap-6 text-left">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm text-center font-medium shadow-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block mb-2 text-slate-700 text-sm font-semibold">Username / Email / Team Name</label>
            <div className="relative">
              <Shield size={18} className="text-slate-400 absolute top-1/2 left-3 -translate-y-1/2" />
              <input 
                type="text" 
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 transition-shadow" 
                placeholder="Enter your username or email" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 text-slate-700 text-sm font-semibold">Password</label>
            <div className="relative">
              <KeyRound size={18} className="text-slate-400 absolute top-1/2 left-3 -translate-y-1/2" />
              <input 
                type="password" 
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 transition-shadow" 
                placeholder="Enter your password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed" 
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
        )}



        <div className="mt-8 text-xs font-medium text-slate-400">
          Admin Login: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 border border-slate-200">admin / admin</code>
        </div>
      </div>
    </div>
  );
}
