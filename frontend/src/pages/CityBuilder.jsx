import React, { useState, useEffect } from 'react';
import { useGameState } from '../hooks/useGameState';
import { useWeb3 } from '../context/Web3Context';
import { Hammer, Trash2, Map, X, Activity, DollarSign, Users, Droplet, Zap, Wallet } from 'lucide-react';
import CityEngine from './CityEngine';
import SidebarHUD from '../components/SidebarHUD';
import BuildToolbar from '../components/BuildToolbar';
import ContextPanel from '../components/ContextPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import '../styles/global.css';
import '../styles/city.css';

export default function CityBuilder() {
  const [teamId, setTeamId] = useState(localStorage.getItem('chainquest_team_id') || null);
  const { gameState, loading, error, setGameState, setSuspendUpdates } = useGameState(teamId);
  const { account, balance, connectWallet, disconnectWallet, isConnecting, payGasFee } = useWeb3();
  
  const [selectedBuildingType, setSelectedBuildingType] = useState(null);
  const [isBulldozer, setIsBulldozer] = useState(false);
  const [isMoveTool, setIsMoveTool] = useState(false);
  const [movingBuilding, setMovingBuilding] = useState(null);
  const [buildGuideMode, setBuildGuideMode] = useState(true);
  const [buildError, setBuildError] = useState(null);
  const [buildingsDict, setBuildingsDict] = useState({});
  const [activeCategory, setActiveCategory] = useState(null);
  
  const [selectedPlacedBuilding, setSelectedPlacedBuilding] = useState(null);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [roads, setRoads] = useState([]);
  const [draftRoads, setDraftRoads] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/city/buildings`)
      .then(res => res.json())
      .then(data => {
        setBuildingsDict(data);
      })
      .catch(err => console.error("Failed to load buildings:", err));
  }, []);

  // Removed auto-registration to enforce Login flow

  if (!teamId || loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading Engine...</div>;
  if (error) return <div style={{ color: 'red', padding: '2rem' }}>Error: {error}</div>;
  if (!gameState) return null;

  const unlockedLand = gameState.unlockedLand ? (Array.isArray(gameState.unlockedLand) ? gameState.unlockedLand : JSON.parse(gameState.unlockedLand)) : [];
  const ownedArea = (unlockedLand.length === 0 ? 1 : unlockedLand.length) * 4;
  const availableArea = 100 - ownedArea;

  const showError = (msg) => {
    setBuildError(msg);
    setTimeout(() => setBuildError(null), 3000);
  };

  const checkWeb3 = async () => {
    // Wait slightly to let the browser paint the optimistic UI before MetaMask potentially blocks it
    await new Promise(r => setTimeout(r, 50));
    
    let currentAccount = account;
    if (!currentAccount) {
      const signer = await connectWallet();
      if (!signer) {
        showError("Please connect MetaMask first!");
        return false;
      }
    }
    try {
      await payGasFee("0.01"); // Simulate a small gas fee
      return true;
    } catch (err) {
      showError("Gas fee rejected: " + err.message);
      return false;
    }
  };

  const handleBuild = async (x, y, rotation = 0) => {
    if (!selectedBuildingType) return;
    const bDef = buildingsDict[selectedBuildingType];
    if (gameState.ctkBalance < bDef.cost) {
      return showError("Insufficient CTK!");
    }

    const optimisticBuilding = {
      id: 'temp-' + Date.now(),
      type: selectedBuildingType,
      xCoord: x,
      yCoord: y,
      rotation: rotation,
      status: 'Active'
    };
    
    const prevCTK = gameState.ctkBalance;
    setGameState({
      ...gameState,
      ctkBalance: prevCTK - bDef.cost,
      buildings: [...gameState.buildings, optimisticBuilding]
    });

    setSuspendUpdates(true);
    const paidGas = await checkWeb3();
    setSuspendUpdates(false);
    
    if (!paidGas) {
      setGameState({ ...gameState, ctkBalance: prevCTK, buildings: gameState.buildings.filter(b => b.id !== optimisticBuilding.id) });
      return;
    }
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/city/build`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, buildingType: selectedBuildingType, xCoord: x, yCoord: y, rotation })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to build');
      setGameState(prev => ({
        ...prev,
        ctkBalance: data.ctkBalance,
        buildings: prev.buildings.map(b => b.id === optimisticBuilding.id ? data.building : b)
      }));
    } catch (err) {
      showError(err.message);
      setGameState({ ...gameState, ctkBalance: prevCTK, buildings: gameState.buildings.filter(b => b.id !== optimisticBuilding.id) });
    }
  };

  const getBuildingAtCoord = (x, y) => {
    return gameState.buildings.find(b => {
      const bStats = buildingsDict[b.type];
      const bSize = bStats ? bStats.size : { x: 1, z: 1 };
      return x >= b.xCoord && x < b.xCoord + bSize.x && y >= b.yCoord && y < b.yCoord + bSize.z;
    });
  };

  const handleDemolish = async (x, y) => {
    const buildingToKill = getBuildingAtCoord(Math.round(x), Math.round(y));
    if (!buildingToKill) return;

    setGameState({ ...gameState, buildings: gameState.buildings.filter(b => b.id !== buildingToKill.id) });
    if (selectedPlacedBuilding?.id === buildingToKill.id) setSelectedPlacedBuilding(null);
    
    setSuspendUpdates(true);
    const paidGas = await checkWeb3();
    setSuspendUpdates(false);
    
    if (!paidGas) {
      setGameState(prev => ({...prev, buildings: [...prev.buildings, buildingToKill]}));
      return;
    }
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/city/demolish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, xCoord: buildingToKill.xCoord, yCoord: buildingToKill.yCoord })
      });
      if (!res.ok) throw new Error("Failed to demolish");
    } catch (err) {
      showError(err.message);
      setGameState(prev => ({...prev, buildings: [...prev.buildings, buildingToKill]}));
    }
  };

  const handleUpgrade = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/city/upgradeBuilding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to upgrade");
      
      setGameState(prev => ({
        ...prev,
        ctkBalance: data.ctkBalance,
        buildings: prev.buildings.map(b => b.id === id ? data.building : b)
      }));
      
      if (selectedPlacedBuilding?.id === id) {
        setSelectedPlacedBuilding(data.building);
      }
    } catch (err) {
      showError(err.message);
    }
  };

  const handleObjectSelect = (x, y) => {
    const b = getBuildingAtCoord(Math.round(x), Math.round(y));
    if (b) {
      if (isMoveTool) {
        setMovingBuilding(b);
        setSelectedBuildingType(b.type); // For ghost overlay
      } else {
        setSelectedPlacedBuilding(b);
        setSelectedParcel(null);
      }
    } else {
      setSelectedPlacedBuilding(null);
    }
  };

  const handleMove = async (x, y, rotation = 0) => {
    if (!movingBuilding) return;

    const optimisticBuilding = { ...movingBuilding, xCoord: x, yCoord: y, rotation };
    setGameState({
      ...gameState,
      buildings: gameState.buildings.map(b => b.id === optimisticBuilding.id ? optimisticBuilding : b)
    });
    setMovingBuilding(null);
    setSelectedBuildingType(null);
    
    setSuspendUpdates(true);
    const paidGas = await checkWeb3();
    setSuspendUpdates(false);
    
    if (!paidGas) {
      setGameState(prev => ({...prev, buildings: prev.buildings.map(b => b.id === movingBuilding.id ? movingBuilding : b)}));
      return;
    }
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/city/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, id: optimisticBuilding.id, xCoord: x, yCoord: y, rotation })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to move');
    } catch (err) {
      showError(err.message);
      setGameState(prev => ({...prev, buildings: prev.buildings.map(b => b.id === movingBuilding.id ? movingBuilding : b)}));
    }
  };

  const handleParcelSelect = (chunkId, isOwned, isAvailable, coords) => {
    setSelectedPlacedBuilding(null);
    setSelectedParcel({ id: chunkId, isOwned, isAvailable, coords });
  };

  const handleBuyLand = async () => {
    if (!selectedParcel || !selectedParcel.isAvailable) return;
    const cost = 100000;
    if (gameState.ctkBalance < cost) {
      return showError("Insufficient CTK to buy land!");
    }

    const prevCTK = gameState.ctkBalance;
    const prevLand = gameState.unlockedLand || [];
    const optimisticLand = [...prevLand, selectedParcel.id];
    
    setGameState({
      ...gameState,
      ctkBalance: prevCTK - cost,
      unlockedLand: optimisticLand
    });
    setSelectedParcel(prev => ({...prev, isOwned: true, isAvailable: false}));

    setSuspendUpdates(true);
    const paidGas = await checkWeb3();
    setSuspendUpdates(false);
    
    if (!paidGas) {
      setGameState({ ...gameState, ctkBalance: prevCTK, unlockedLand: prevLand });
      setSelectedParcel(prev => ({...prev, isOwned: false, isAvailable: true}));
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/city/buyLand`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, chunkId: selectedParcel.id, cost })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to buy land');
      setGameState(prev => ({...prev, ctkBalance: data.ctkBalance, unlockedLand: data.unlockedLand}));
    } catch (err) {
      showError(err.message);
      setGameState({ ...gameState, ctkBalance: prevCTK, unlockedLand: prevLand });
    }
  };

  const handleBuildRoad = (path) => {
    // Just add to drafts
    setDraftRoads(prev => [...prev, path]);
  };

  const confirmDraftRoads = async () => {
    if (draftRoads.length === 0) return;

    let totalLength = 0;
    draftRoads.forEach(path => {
      for (let i = 0; i < path.length - 1; i++) {
        totalLength += Math.abs(path[i].x - path[i+1].x) + Math.abs(path[i].z - path[i+1].z);
      }
    });
    
    const cost = totalLength * 1000;

    if (gameState.ctkBalance < cost) {
      return showError(`Need ${cost.toLocaleString()} CTK to build these roads.`);
    }

    const roadsToSubmit = [...draftRoads];
    setRoads(prev => [...prev, ...roadsToSubmit]);
    setDraftRoads([]);
    
    const prevCTK = gameState.ctkBalance;
    setGameState({ ...gameState, ctkBalance: prevCTK - cost });

    setSuspendUpdates(true);
    const paidGas = await checkWeb3();
    setSuspendUpdates(false);
    
    if (!paidGas) {
      setGameState({ ...gameState, ctkBalance: prevCTK });
      setRoads(prev => prev.filter(r => !roadsToSubmit.includes(r)));
      setDraftRoads(roadsToSubmit);
      return;
    }

    try {
      // Send multiple sequential requests or a single one if backend supports it.
      // Currently backend accepts single path. For simplicity, just charge the cost and save locally since roads aren't persisted in this prototype backend anyway.
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/city/buildRoad`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId, path: roadsToSubmit[0], cost })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to build roads');
      setGameState(prev => ({...prev, ctkBalance: data.ctkBalance}));
    } catch (err) {
      showError(err.message);
      setGameState({ ...gameState, ctkBalance: prevCTK });
      setRoads(prev => prev.filter(r => !roadsToSubmit.includes(r)));
    }
  };

  const buildingCategories = Object.entries(buildingsDict).reduce((acc, [name, data]) => {
    if (!acc[data.type]) acc[data.type] = [];
    acc[data.type].push({ name, ...data });
    return acc;
  }, {});

  const categories = Object.keys(buildingCategories);

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#e2e8f0]">
      <CityEngine 
        buildings={gameState.buildings} 
        unlockedLand={unlockedLand}
        roads={[...roads, ...draftRoads]}
        onBuild={(x, y, rotation = 0) => {
          if (isBulldozer) handleDemolish(x, y);
          else if (isMoveTool && movingBuilding) handleMove(x, y, rotation);
          else if (selectedBuildingType && !isMoveTool) handleBuild(x, y, rotation);
          else handleObjectSelect(x, y);
        }}
        onParcelSelect={handleParcelSelect}
        onBuildRoad={handleBuildRoad}
        selectedBuildingType={!isBulldozer ? selectedBuildingType : null}
        buildingsDict={buildingsDict}
        buildGuideMode={buildGuideMode}
        activeCategory={activeCategory}
      />

      <SidebarHUD 
        gameState={gameState}
        account={account}
        connectWallet={connectWallet}
        disconnectWallet={disconnectWallet}
        isConnecting={isConnecting}
      />

      {buildError && (
        <div className="alert-toast">
          {buildError}
        </div>
      )}



      <ContextPanel 
        gameState={gameState}
        selectedPlacedBuilding={selectedPlacedBuilding}
        setSelectedPlacedBuilding={setSelectedPlacedBuilding}
        selectedBuildingType={selectedBuildingType}
        isBulldozer={isBulldozer}
        buildingsDict={buildingsDict}
        handleDemolish={handleDemolish}
        activeCategory={activeCategory}
        draftRoads={draftRoads}
        confirmDraftRoads={confirmDraftRoads}
        setDraftRoads={setDraftRoads}
        selectedParcel={selectedParcel}
        setSelectedParcel={setSelectedParcel}
        handleBuyLand={handleBuyLand}
        handleUpgrade={handleUpgrade}
      />

      <BuildToolbar 
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        selectedBuildingType={selectedBuildingType}
        setSelectedBuildingType={setSelectedBuildingType}
        isBulldozer={isBulldozer}
        setIsBulldozer={setIsBulldozer}
        isMoveTool={isMoveTool}
        setIsMoveTool={setIsMoveTool}
        buildGuideMode={buildGuideMode}
        setBuildGuideMode={setBuildGuideMode}
        buildingCategories={buildingCategories}
        setSelectedPlacedBuilding={setSelectedPlacedBuilding}
        setSelectedParcel={setSelectedParcel}
        setMovingBuilding={setMovingBuilding}
        currentLevel={gameState.level}
      />

      {/* Toast Notifications */}
      <AnimatePresence>
        {buildError && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="absolute top-24 left-1/2 z-50 flex items-center gap-3 bg-red-500 text-white px-6 py-3 rounded-2xl shadow-[0_10px_40px_rgba(239,68,68,0.4)] font-semibold"
          >
            <AlertCircle size={20} />
            {buildError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
