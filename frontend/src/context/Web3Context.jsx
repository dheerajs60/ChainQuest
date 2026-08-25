import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Web3Context = createContext();

export function useWeb3() {
  return useContext(Web3Context);
}

export const Web3Provider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [transactions, setTransactions] = useState([]);

  // Default Treasury Wallet for the game (mock address)
  const TREASURY_WALLET = '0x73cd97996d638cb8967e5ba6f055c9cccc5a6973';

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        setIsConnecting(true);
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        const web3Provider = new ethers.BrowserProvider(window.ethereum);
        const web3Signer = await web3Provider.getSigner();
        const address = await web3Signer.getAddress();
        
        setProvider(web3Provider);
        setSigner(web3Signer);
        setAccount(address);
        
        // Fetch Balance
        const bal = await web3Provider.getBalance(address);
        setBalance(ethers.formatEther(bal));
        return web3Signer;

      } catch (error) {
        console.error("User denied wallet connection", error);
        return null;
      } finally {
        setIsConnecting(false);
      }
    } else {
      alert('Please install MetaMask to use Web3 features!');
      return null;
    }
  };

  const disconnectWallet = () => {
    setProvider(null);
    setSigner(null);
    setAccount(null);
    setBalance('0');
  };

  const payGasFee = async (amountInHbar = "0.01") => {
    let currentSigner = signer;
    if (!currentSigner) {
      currentSigner = await connectWallet();
      if (!currentSigner) throw new Error("Wallet connection failed or was rejected.");
    }
    try {
      const tx = await currentSigner.sendTransaction({
        to: TREASURY_WALLET,
        value: ethers.parseEther(amountInHbar),
        gasLimit: 100000
      });
      console.log("Transaction Hash:", tx.hash);
      
      const newTx = {
        hash: tx.hash,
        type: 'BUILD_PERMIT_FEE',
        amount: amountInHbar,
        timestamp: new Date().toISOString(),
        status: 'pending'
      };
      setTransactions(prev => [newTx, ...prev]);

      // Process the confirmation in the background so the UI doesn't freeze
      tx.wait().then(receipt => {
        setTransactions(prev => prev.map(t => 
          t.hash === tx.hash ? { ...t, status: 'confirmed' } : t
        ));
      }).catch(err => {
        console.error("Tx confirmation failed:", err);
      });

      return tx;
    } catch (error) {
      console.error("Gas fee transaction failed:", error);
      if (error.code === 'ACTION_REJECTED' || (error.message && error.message.includes('user rejected'))) {
        throw new Error("Transaction rejected");
      }
      throw error;
    }
  };

  // Update balance when account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          if (provider) {
            provider.getBalance(accounts[0]).then(bal => setBalance(ethers.formatEther(bal)));
          }
        } else {
          disconnectWallet();
        }
      });
    }
  }, [provider]);

  const signMessage = async (message) => {
    let currentSigner = signer;
    if (!currentSigner) {
      currentSigner = await connectWallet();
      if (!currentSigner) throw new Error("Wallet connection failed.");
    }
    try {
      const signature = await currentSigner.signMessage(message);
      return signature;
    } catch (error) {
      console.error("Message signing failed", error);
      throw error;
    }
  };

  return (
    <Web3Context.Provider value={{
      provider,
      signer,
      account,
      balance,
      isConnecting,
      connectWallet,
      disconnectWallet,
      payGasFee,
      signMessage,
      TREASURY_WALLET,
      transactions
    }}>
      {children}
    </Web3Context.Provider>
  );
};
