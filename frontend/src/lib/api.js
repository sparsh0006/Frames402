import axios from 'axios';
import { ethers } from 'ethers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const TREASURY_ADDRESS = "0x5a4F5966172aBC9E8204E91a4D876DF4F884a8bA";

// Arbitrum Sepolia Config
const CHAIN_ID_HEX = '0x66eee'; // 421614
const CHAIN_ID_DEC = 421614;

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error.response?.data || { message: 'Network Error' });
  }
);

/**
 * 🛡️ ROBUST PAYMENT HELPER (Legacy Mode)
 * Forces a Legacy (Type 0) transaction to bypass EIP-1559 estimation errors.
 */
const sendEthPayment = async (amountEth) => {
  if (typeof window === 'undefined' || !window.ethereum) {
    alert("MetaMask is not installed!");
    throw new Error("MetaMask not found.");
  }

  try {
    // 1. Connect & Initialize
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    const userAddress = accounts[0];
    const provider = new ethers.BrowserProvider(window.ethereum);
    
    // 2. Network Check
    const network = await provider.getNetwork();
    if (Number(network.chainId) !== CHAIN_ID_DEC) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: CHAIN_ID_HEX }],
        });
        await new Promise(r => setTimeout(r, 1000)); // Wait for switch
      } catch (switchError) {
        // If chain missing, add it
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: CHAIN_ID_HEX,
              chainName: 'Arbitrum Sepolia',
              rpcUrls: ['https://sepolia-rollup.arbitrum.io/rpc'],
              blockExplorerUrls: ['https://sepolia.arbiscan.io'],
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            }],
          });
        } else {
          throw switchError;
        }
      }
    }

    // 3. Calculate Values
    const amountWei = ethers.parseEther(amountEth.toString());
    const valueHex = "0x" + amountWei.toString(16).replace(/^0+/, ''); // Remove leading zeros if any

    // 4. Manual Gas Pricing (The Fix for -32603)
    // We fetch the current gas price and multiply by 1.5 to guarantee acceptance
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice || ethers.parseUnits('0.1', 'gwei'); // Fallback
    const boostedGasPrice = (gasPrice * 150n) / 100n; // +50% buffer
    const gasPriceHex = "0x" + boostedGasPrice.toString(16);

    console.log(`💸 Sending ${amountEth} ETH (Legacy Mode)`);
    console.log(`⛽ Gas Price: ${ethers.formatUnits(boostedGasPrice, 'gwei')} gwei`);

    // 5. Send Raw Legacy Transaction
    const txHash = await window.ethereum.request({
      method: 'eth_sendTransaction',
      params: [
        {
          from: userAddress,
          to: TREASURY_ADDRESS,
          value: valueHex,
          data: "0x",
          gas: "0x186A0",      // 100,000 Gas Limit (High buffer)
          gasPrice: gasPriceHex // Explicit Gas Price forces Legacy Tx
        },
      ],
    });

    console.log("✅ Transaction Sent:", txHash);
    
    // 6. Wait for Confirmation
    console.log("⏳ Waiting for block...");
    await provider.waitForTransaction(txHash);
    console.log("🎉 Confirmed!");

    return txHash;

  } catch (error) {
    console.error("❌ Payment Failed:", error);
    
    if (error.code === 4001) throw new Error("Transaction rejected.");
    
    // If it STILL fails with -32603, the Nonce is definitely stuck.
    if (error.code === -32603) {
      alert("CRITICAL: Your MetaMask is stuck on a failed transaction.\n\nPlease go to MetaMask > Settings > Advanced > 'Clear activity tab data' and try again.");
      throw new Error("MetaMask nonce out of sync. Please reset account in settings.");
    }
    
    throw new Error(error.message || "Transaction failed");
  }
};

const apiService = {
  async getBattles() { return api.get('/battles'); },
  async getBattle(id) { return api.get(`/battles/${id}`); },

  async createBattle(theme, duration) { 
    try {
      const paymentTx = await sendEthPayment("0.0001"); 
      return api.post('/battles', { theme, duration, paymentTx });
    } catch (error) {
      throw error;
    }
  },

  async resolveBattle(id) { return api.post(`/battles/${id}/resolve`); },

  async submitPhoto(battleId, photoFile) {
    try {
      const paymentTx = await sendEthPayment("0.0001");
      const formData = new FormData();
      formData.append('photo', photoFile);
      formData.append('battleId', battleId);
      formData.append('paymentTx', paymentTx); 

      return api.post('/photos/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } catch (error) {
      throw error;
    }
  },

  async placeBet(photoId, amount) {
    try {
      const paymentTx = await sendEthPayment(amount.toString());
      return api.post(`/photos/${photoId}/bet`, { amount, paymentTx });
    } catch (error) {
      throw error;
    }
  },

  async getPhoto(id) { return api.get(`/photos/${id}`); }
};

export default apiService;