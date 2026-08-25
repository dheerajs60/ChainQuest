import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, PieChart, Building2, Heart, CheckCircle2, FileText, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

const AVAILABLE_POLICIES = [
  { id: 'basic_tax', name: 'Basic Taxation', icon: DollarSign, unlockLevel: 1 },
  { id: 'education_funding', name: 'Education Funding', icon: PieChart, unlockLevel: 2 },
  { id: 'healthcare_funding', name: 'Healthcare Funding', icon: Heart, unlockLevel: 3 },
  { id: 'subsidies', name: 'Industry Subsidies', icon: Building2, unlockLevel: 3 },
  { id: 'corporate_tax', name: 'Corporate Tax', icon: DollarSign, unlockLevel: 4 },
  { id: 'trade_policy', name: 'Trade Policy', icon: TrendingUp, unlockLevel: 5 },
  { id: 'environmental_regulation', name: 'Environmental Regulation', icon: CheckCircle2, unlockLevel: 5 },
  { id: 'research_grants', name: 'Research Grants', icon: PieChart, unlockLevel: 6 },
  { id: 'economic_stimulus', name: 'Economic Stimulus', icon: TrendingUp, unlockLevel: 7 },
  { id: 'interest_rate_policy', name: 'Interest Rates', icon: DollarSign, unlockLevel: 7 },
  { id: 'foreign_investment', name: 'Foreign Investment', icon: Building2, unlockLevel: 8 },
  { id: 'trade_agreements', name: 'Trade Agreements', icon: TrendingUp, unlockLevel: 9 },
  { id: 'global_infrastructure', name: 'Global Infrastructure', icon: Building2, unlockLevel: 10 }
];

export default function Economy() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const { gameState, setGameState } = useGameState(teamId);
  const [taxRate, setTaxRate] = useState(12);
  const [policies, setPolicies] = useState([]);
  const [budgets, setBudgets] = useState({
    infrastructure: 45,
    healthcare: 25,
    education: 20,
    defense: 10
  });
  const [prediction, setPrediction] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/economy/${teamId}`)
      .then(res => res.json())
      .then(data => {
        if (data.taxRate) setTaxRate(data.taxRate);
        if (data.activePolicies) setPolicies(data.activePolicies);
        if (data.budgets) setBudgets(data.budgets);
        if (data.prediction) setPrediction(data.prediction);
      });
  }, [teamId]);

  const togglePolicy = (policy) => {
    setPolicies(prev => prev.includes(policy) ? prev.filter(p => p !== policy) : [...prev, policy]);
  };

  const handleBudgetChange = (category, value) => {
    setBudgets(prev => ({ ...prev, [category]: parseInt(value) }));
  };

  const handleApply = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/economy/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, taxRate: parseFloat(taxRate), activePolicies: policies, budgets })
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <TrendingUp size={32} className="text-blue-600" /> Economy & Taxation
        </h1>
        <p className="text-slate-600 mt-2 text-lg">Manage your national budget, adjust tax rates, and stimulate economic growth.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Tax Policy */}
        <div className="md:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-fit">
          <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-6">
            <DollarSign size={20} className="text-blue-600"/> Fiscal Policy
          </h2>
          <div className="mb-6">
            <label className="block mb-4 font-semibold text-slate-900">
              National Income Tax: <span className="text-blue-600">{taxRate}%</span>
            </label>
            <input 
              type="range" 
              min="0" 
              max="40" 
              value={taxRate} 
              onChange={e => setTaxRate(e.target.value)} 
              className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs font-semibold text-slate-500 mt-2 uppercase tracking-wide">
              <span>0% (Stimulus)</span>
              <span>40% (Austerity)</span>
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center mb-6">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">ML Projected Revenue Multiplier</div>
            <div className={`text-3xl font-bold ${prediction?.revenueMultiplier > 0.5 ? 'text-emerald-500' : 'text-red-500'}`}>
              x{prediction ? prediction.revenueMultiplier.toFixed(2) : '1.00'}
            </div>
          </div>
          
          <button 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2"
            onClick={handleApply}
          >
            {saved ? <><CheckCircle2 size={18}/> Applied Successfully</> : "Apply Tax Policy"}
          </button>
        </div>

        {/* Right Column: Budget Breakdown */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-fit">
          <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-2">
            <PieChart size={20} className="text-blue-600"/> Budget Allocation
          </h2>
          <p className="text-slate-600 text-sm mb-8">
            Current Gross Domestic Product (GDP): <strong className="text-emerald-600 font-bold ml-1">${(gameState?.gdp || 0).toLocaleString()}</strong>
          </p>

          <div className="flex flex-col gap-5">
            <div>
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span className="text-slate-700">Infrastructure</span>
                <span className="text-blue-600">{budgets.infrastructure}%</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={budgets.infrastructure} 
                onChange={(e) => handleBudgetChange('infrastructure', e.target.value)}
                className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span className="text-slate-700">Healthcare</span>
                <span className="text-emerald-500">{budgets.healthcare}%</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={budgets.healthcare} 
                onChange={(e) => handleBudgetChange('healthcare', e.target.value)}
                className="w-full accent-emerald-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span className="text-slate-700">Education</span>
                <span className="text-amber-500">{budgets.education}%</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={budgets.education} 
                onChange={(e) => handleBudgetChange('education', e.target.value)}
                className="w-full accent-amber-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <div className="flex justify-between text-sm font-semibold mb-2 mt-4">
                <span className="text-slate-700">Defense</span>
                <span className="text-amber-500">{budgets.defense}%</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={budgets.defense} 
                onChange={(e) => handleBudgetChange('defense', e.target.value)}
                className="w-full accent-amber-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="mt-8">
            <h3 className="font-semibold text-slate-900 mb-4">National Policies</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
               {AVAILABLE_POLICIES.map(policy => {
                 const isLocked = policy.unlockLevel > (gameState?.level || 1);
                 const Icon = policy.icon;
                 return (
                   <button 
                     key={policy.id}
                     disabled={isLocked}
                     onClick={() => togglePolicy(policy.id)}
                     className={`flex items-center justify-start gap-3 font-semibold py-3 px-4 rounded-xl transition-all border relative ${
                       isLocked 
                         ? 'bg-slate-50 text-slate-400 border-transparent cursor-not-allowed grayscale'
                         : policies.includes(policy.id) 
                           ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                           : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                     }`}
                   >
                     <Icon size={18} className={isLocked ? 'text-slate-300' : policies.includes(policy.id) ? 'text-white' : 'text-slate-400'} /> 
                     <span className="text-sm truncate">{policy.name}</span>
                     {isLocked && (
                       <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-red-400 bg-red-400/10 px-2 py-0.5 rounded">
                         LVL {policy.unlockLevel}
                       </div>
                     )}
                   </button>
                 );
               })}
            </div>
          </div>
        </div>

      </div>

      {/* Treasury Ledger Section */}
      <div className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2 mb-6">
          <FileText size={20} className="text-blue-600"/> Treasury Ledger
        </h2>
        
        {(() => {
          let expenses = { maintenance: 0, budget: 0, net: 0 };
          try {
            if (gameState?.activeTreaties) {
              expenses = typeof gameState.activeTreaties === 'string' ? JSON.parse(gameState.activeTreaties) : gameState.activeTreaties;
            }
          } catch(e) {}
          
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                  <ArrowUpRight size={16} className="text-emerald-500"/> Revenue
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Income Tax</span>
                    <span className="text-emerald-600 font-bold">+${(gameState?.taxRevenue || 0).toLocaleString()}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between">
                  <span className="text-slate-800 font-bold">Total Gross Revenue</span>
                  <span className="text-emerald-600 font-bold text-lg">+${(gameState?.taxRevenue || 0).toLocaleString()}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                  <ArrowDownRight size={16} className="text-red-500"/> Expenses
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Building Maintenance</span>
                    <span className="text-red-500 font-bold">-${(expenses?.maintenance || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Budget Programs (Pop)</span>
                    <span className="text-red-500 font-bold">-${(expenses?.budget || 0).toLocaleString()}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between">
                  <span className="text-slate-800 font-bold">Total Operational Cost</span>
                  <span className="text-red-500 font-bold text-lg">-${((expenses?.maintenance || 0) + (expenses?.budget || 0)).toLocaleString()}</span>
                </div>
              </div>
            </div>
          );
        })()}

        <div className="mt-6 p-4 rounded-xl border border-slate-200 flex justify-between items-center bg-white shadow-sm">
          <span className="text-lg font-bold text-slate-700">Projected Monthly Net Balance:</span>
          {(() => {
            let expenses = { maintenance: 0, budget: 0, net: 0 };
            try {
              if (gameState?.activeTreaties) {
                expenses = typeof gameState.activeTreaties === 'string' ? JSON.parse(gameState.activeTreaties) : gameState.activeTreaties;
              }
            } catch(e) {}
            
            const netIncome = expenses.net || 0;
            return (
              <span className={`text-2xl font-bold ${netIncome >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {netIncome >= 0 ? '+' : ''}${netIncome.toLocaleString()}
              </span>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
