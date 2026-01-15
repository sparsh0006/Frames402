import dotenv from 'dotenv';
import { ethers } from 'ethers';

dotenv.config();

/**
 * =========================================================
 * Global Configuration
 * =========================================================
 */
export const CONFIG = {
  /* ───────────── Server ───────────── */
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',

  /* ───────────── Arbitrum (Stylus) ───────────── */
  ARBITRUM_RPC_URL:
    process.env.ARBITRUM_RPC_URL ||
    'https://sepolia-rollup.arbitrum.io/rpc',

  CONTRACT_ADDRESS: process.env.CONTRACT_ADDRESS || '0xf19a74aab361d4209854379a69223d4cac8ed2d2',
  PRIVATE_KEY: process.env.PRIVATE_KEY || '',
  CHAIN_ID: 421614, // Arbitrum Sepolia

  /* ───────────── IPFS (Pinata) ───────────── */
  PINATA_API_KEY: process.env.PINATA_API_KEY || '',
  PINATA_SECRET_KEY: process.env.PINATA_SECRET_KEY || '',
  PINATA_GATEWAY: 'https://gateway.pinata.cloud/ipfs/',

  /* ───────────── Claude AI ───────────── */
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || '',
  AI_MODEL: 'claude-sonnet-4-20250514',

  /* ───────────── x402 Protocol ───────────── */
  X402_WALLET_ADDRESS: process.env.X402_WALLET_ADDRESS || '',
  X402_PAYMENT_THRESHOLD:
    parseFloat(process.env.X402_PAYMENT_THRESHOLD) || 0.001,

  /* ───────────── Payments (ETH, NOT USDC) ───────────── */
  ENTRY_FEE: '0.001', // 0.001 ETH
  MIN_BET: '0.001',   // 0.001 ETH
  PLATFORM_FEE_BPS: 500, // 5%

  /* ───────────── Battle Settings ───────────── */
  DEFAULT_BATTLE_DURATION: 24 * 60 * 60, // 24 hours
  MAX_PHOTOS_PER_BATTLE: 100,
};

/**
 * =========================================================
 * SAFETY GUARDS
 * =========================================================
 */

if (
  CONFIG.PRIVATE_KEY &&
  !/^0x[0-9a-fA-F]{64}$/.test(CONFIG.PRIVATE_KEY)
) {
  throw new Error(
    '❌ Invalid PRIVATE_KEY in .env (must be 64 hex chars with 0x prefix)'
  );
}

if (CONFIG.CONTRACT_ADDRESS && !ethers.isAddress(CONFIG.CONTRACT_ADDRESS)) {
  throw new Error('❌ Invalid CONTRACT_ADDRESS in .env');
}

if (!CONFIG.ARBITRUM_RPC_URL.startsWith('http')) {
  throw new Error('❌ Invalid ARBITRUM_RPC_URL');
}

/**
 * =========================================================
 * Stylus Contract ABI (SNAKE_CASE - matches deployed contract)
 * =========================================================
 */
export const CONTRACT_ABI = [
  // Write functions (snake_case)
  'function init()',
  'function create_battle(string theme, uint256 duration) returns (uint256)',
  'function submit_photo(uint256 battle_id, string ipfs) payable returns (uint256)',
  'function place_bet(uint256 photo_id) payable',
  'function resolve_battle(uint256 battle_id)',
  'function claim_winnings(uint256 battle_id)',

  // View functions (snake_case)
  'function get_battle_count() view returns (uint256)',
  'function get_photo_count() view returns (uint256)',
  'function get_owner() view returns (address)',
  'function get_platform_fee_bps() view returns (uint256)',
  'function get_battle(uint256 battle_id) view returns (string, uint256, uint256, bool, uint256, uint256)',
  'function get_photo(uint256 photo_id) view returns (uint256, address, string, uint256)',
  'function get_user_bet(uint256 photo_id, address user) view returns (uint256)',
];

console.log('📋 Loaded config:');
console.log(`   Contract: ${CONFIG.CONTRACT_ADDRESS}`);
console.log(`   RPC: ${CONFIG.ARBITRUM_RPC_URL}`);

export default CONFIG;