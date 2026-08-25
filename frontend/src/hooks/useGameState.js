import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

export function useGameState(teamId) {
  const [gameState, setGameState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Also expose socket for manual emits if needed
  const [socket, setSocket] = useState(null);

  const [suspendUpdates, setSuspendUpdates] = useState(false);
  const suspendRef = useRef(false);

  useEffect(() => {
    suspendRef.current = suspendUpdates;
  }, [suspendUpdates]);

  useEffect(() => {
    if (!teamId) return;
    
    let activeSocket = null;
    
    // Initial fetch
    const fetchState = async () => {
      try {
        const response = await fetch(`${API_URL}/api/city/state/${teamId}`);
        if (!response.ok) throw new Error('Failed to fetch city state');
        const data = await response.json();
        setGameState(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    
    fetchState();

    // Socket.io connection for real-time simulation ticks
    activeSocket = io(API_URL);
    setSocket(activeSocket);

    // Listen to the team-specific update channel
    activeSocket.on(`state_update_${teamId}`, (updatedState) => {
      if (!suspendRef.current) {
        setGameState(updatedState);
      }
    });

    activeSocket.on('notification', (data) => {
      if (data.teamId === teamId || data.teamId === 'ALL') {
        if (data.type === 'SUCCESS') toast.success(data.message);
        else if (data.type === 'ERROR') toast.error(data.message);
        else toast(data.message);
      }
    });

    return () => {
      if (activeSocket) activeSocket.disconnect();
    };
  }, [teamId]);

  return { gameState, loading, error, socket, setGameState, setSuspendUpdates };
}
