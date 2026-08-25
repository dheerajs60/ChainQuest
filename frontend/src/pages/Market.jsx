import React, { useState, useEffect } from 'react';
import { ShoppingCart, TrendingUp, TrendingDown, RefreshCcw, Lock } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';

// Using the 12 real resources from the backend
const MARKET_CATEGORIES = [
  { id: 'raw', name: 'Raw Materials', unlockLevel: 1, items: ['food', 'water', 'energy'] },
  { id: 'construction', name: 'Construction', unlockLevel: 2, items: ['steel', 'concrete'] },
  { id: 'industrial', name: 'Industrial', unlockLevel: 3, items: ['oil', 'gas', 'machinery'] },
  { id: 'technology', name: 'Technology', unlockLevel: 4, items: ['electronics', 'medicine'] },
  { id: 'advanced', name: 'Advanced Tech', unlockLevel: 5, items: ['rare earths', 'luxury goods'] }
];

export default function Market() {
  const teamId = localStorage.getItem('chainquest_team_id');
  const { gameState, loading: stateLoading } = useGameState(teamId);
  const [commodities, setCommodities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [activeTab, setActiveTab] = useState('raw');
  const [tradeAmount, setTradeAmount] = useState(100);

  const fetchPrices = () => {
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/market`)
      .then(res => res.json())
      .then(data => {
        if (!data || data.error) return;
        const arr = data.map(item => ({
          id: item.name, // e.g. "food"
          name: item.name.replace(/\b\w/g, l => l.toUpperCase()),
          price: Math.floor(item.currentPrice),
          trend: item.priceTrend > 0 ? 'up' : 'down',
          change: `${item.priceTrend > 0 ? '+' : ''}${item.priceTrend.toFixed(1)}%`,
          globalStock: Math.floor(item.stock)
        }));
        
        setCommodities(arr);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleTrade = async (commodityId, type) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/market/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, resourceName: commodityId, quantity: Number(tradeAmount) })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        setTimeout(() => setError(null), 3000);
      } else {
        alert(`Successfully ${type === 'buy' ? 'bought' : 'sold'} ${tradeAmount} ${commodityId}. Cost/Revenue updated!`);
        fetchPrices(); // Refresh prices & stock
      }
    } catch (e) {
      setError(e.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  if (stateLoading || !gameState) return <div className="p-8 text-white">Loading Market...</div>;

  const currentLevel = gameState.level || 1;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <ShoppingCart size={32} className="text-blue-600" /> Global Market
          </h1>
          <p className="text-slate-600 mt-2 text-lg">Trade commodities and resources with other nations or the global reserve.</p>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold text-slate-500 uppercase">Your Treasury</div>
          <div className="text-2xl font-bold text-emerald-600">${(gameState.treasury || 0).toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-200">
          {MARKET_CATEGORIES.map(cat => {
            const isLocked = cat.unlockLevel > currentLevel;
            return (
              <button
                key={cat.id}
                disabled={isLocked}
                onClick={() => setActiveTab(cat.id)}
                className={`px-6 py-4 font-semibold text-sm whitespace-nowrap border-b-2 transition-colors ${
                  isLocked 
                    ? 'text-slate-300 border-transparent cursor-not-allowed flex items-center gap-2'
                    : activeTab === cat.id 
                      ? 'text-blue-600 border-blue-600 bg-blue-50/50' 
                      : 'text-slate-600 border-transparent hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {isLocked && <Lock size={14} />} {cat.name} {isLocked && `(Lvl ${cat.unlockLevel})`}
              </button>
            )
          })}
        </div>

        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <label className="text-sm font-semibold text-slate-700">Trade Quantity:</label>
              <input 
                type="number"
                min="1"
                value={tradeAmount} 
                onChange={(e) => setTradeAmount(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none w-32"
              />
            </div>
            <button onClick={fetchPrices} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
              <RefreshCcw size={16} className={loading ? "animate-spin" : ""} /> Refresh Prices
            </button>
          </div>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {commodities
              .filter(c => {
                const cat = MARKET_CATEGORIES.find(cat => cat.id === activeTab);
                return cat ? cat.items.includes(c.id) : false;
              })
              .map(c => {
                // Check if the specific item requires a higher level (e.g., advanced items within a category)
                let itemRequiredLvl = 1;
                MARKET_CATEGORIES.forEach(cat => {
                  if (cat.items.includes(c.id)) itemRequiredLvl = cat.unlockLevel;
                });
                const isItemLocked = itemRequiredLvl > currentLevel;

                return (
                  <div key={c.id} className={`p-5 bg-white rounded-xl border border-slate-200 transition-shadow shadow-sm flex flex-col ${isItemLocked ? 'opacity-50 grayscale' : 'hover:shadow-md'}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">{c.name}</div>
                      {isItemLocked && <Lock size={16} className="text-red-400" />}
                    </div>
                    
                    <div className="text-3xl font-bold text-slate-900 mb-2">
                      ${c.price} <span className="text-sm font-medium text-slate-500">/ unit</span>
                    </div>
                    
                    <div className={`flex items-center gap-1 text-sm font-semibold mb-4 ${c.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {c.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      {c.change}
                    </div>

                    <div className="space-y-1 mb-6 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <div className="flex justify-between">
                        <span>Your Stockpile:</span>
                        <span className="font-bold text-slate-800">
                          {gameState?.inventory?.[c.id] || gameState?.[c.id] || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Global Available:</span>
                        <span className="font-bold text-slate-800">
                          {c.globalStock?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between font-semibold border-t border-slate-200 mt-2 pt-2">
                        <span>Total Price:</span>
                        <span className="text-blue-600">${(c.price * tradeAmount).toLocaleString()}</span>
                      </div>
                    </div>
                    
                    <div className="mt-auto grid grid-cols-2 gap-3">
                      <button 
                        disabled={isItemLocked || gameState?.treasury < (c.price * tradeAmount)}
                        onClick={() => handleTrade(c.id, 'buy')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                      >
                        Buy
                      </button>
                      <button 
                        disabled={isItemLocked || (gameState?.inventory?.[c.id] || gameState?.[c.id] || 0) < tradeAmount}
                        onClick={() => handleTrade(c.id, 'sell')}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2 rounded-lg transition-colors text-sm border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                      >
                        Sell
                      </button>
                    </div>
                    {isItemLocked && (
                      <div className="mt-3 text-[10px] font-bold text-red-500 text-center uppercase tracking-wider">
                        Requires Level {itemRequiredLvl}
                      </div>
                    )}
                  </div>
                );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
