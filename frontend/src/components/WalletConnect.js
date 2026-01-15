'use client';

import { useState, useEffect } from 'react';
import { Wallet, LogOut, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WalletConnect() {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState('0');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    if (typeof window.ethereum === 'undefined') {
      return;
    }

    try {
      const accounts = await window.ethereum.request({ 
        method: 'eth_accounts' 
      });
      
      if (accounts.length > 0) {
        setConnected(true);
        setAddress(accounts[0]);
        await getBalance(accounts[0]);
      }
    } catch (error) {
      console.error('Connection check error:', error);
    }
  };

  const getBalance = async (addr) => {
    try {
      const bal = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [addr, 'latest'],
      });
      
      // Convert from wei to ETH
      const ethBalance = parseInt(bal, 16) / 1e18;
      setBalance(ethBalance.toFixed(4));
    } catch (error) {
      console.error('Balance error:', error);
    }
  };

  const connect = async () => {
    if (typeof window.ethereum === 'undefined') {
      toast.error('Please install MetaMask!', {
        icon: '🦊',
      });
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      // Check if on Arbitrum Sepolia
      const chainId = await window.ethereum.request({
        method: 'eth_chainId',
      });

      const arbitrumSepoliaChainId = '0x66eee'; // 421614 in hex

      if (chainId !== arbitrumSepoliaChainId) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: arbitrumSepoliaChainId }],
          });
        } catch (switchError) {
          // Chain not added, try to add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: arbitrumSepoliaChainId,
                chainName: 'Arbitrum Sepolia',
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['https://sepolia-rollup.arbitrum.io/rpc'],
                blockExplorerUrls: ['https://sepolia.arbiscan.io'],
              }],
            });
          }
        }
      }

      setConnected(true);
      setAddress(accounts[0]);
      await getBalance(accounts[0]);

      toast.success('Wallet connected!', {
        icon: '✅',
      });

    } catch (error) {
      console.error('Connection error:', error);
      toast.error('Failed to connect wallet');
    }
  };

  const disconnect = () => {
    setConnected(false);
    setAddress('');
    setBalance('0');
    toast.success('Wallet disconnected');
  };

  const copyAddress = async () => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success('Address copied!');
    
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const formatAddress = (addr) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (!connected) {
    return (
      <button onClick={connect} className="btn-primary flex items-center gap-2">
        <Wallet className="w-5 h-5" />
        Connect Wallet
      </button>
    );
  }

  return (
    <div className="relative group">
      <button className="btn-secondary flex items-center gap-2">
        <Wallet className="w-5 h-5" />
        <span className="hidden sm:inline">{formatAddress(address)}</span>
        <span className="sm:hidden">{address.slice(0, 4)}...</span>
      </button>

      {/* Dropdown */}
      <div className="absolute right-0 mt-2 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
        <div className="bg-slate-800 border-2 border-slate-700 rounded-xl p-4 shadow-2xl">
          {/* Address */}
          <div className="mb-4">
            <div className="text-xs text-slate-400 mb-1">Connected Address</div>
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono text-purple-400">
                {formatAddress(address)}
              </code>
              <button
                onClick={copyAddress}
                className="p-1 hover:bg-slate-700 rounded transition"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {/* Balance */}
          <div className="mb-4">
            <div className="text-xs text-slate-400 mb-1">Balance</div>
            <div className="text-lg font-bold text-green-400">
              {balance} ETH
            </div>
          </div>

          {/* Network */}
          <div className="mb-4">
            <div className="text-xs text-slate-400 mb-1">Network</div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm">Arbitrum Sepolia</span>
            </div>
          </div>

          {/* Disconnect */}
          <button
            onClick={disconnect}
            className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
}