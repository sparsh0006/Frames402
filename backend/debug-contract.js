import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

const CONTRACT_ADDRESS = '0xf19a74aab361d4209854379a69223d4cac8ed2d2';
const RPC_URL = 'https://sepolia-rollup.arbitrum.io/rpc';

const ABI = [
  'function init()',
  'function get_battle_count() view returns (uint256)',
  'function get_photo_count() view returns (uint256)',
  'function get_owner() view returns (address)',
  'function get_platform_fee_bps() view returns (uint256)',
];

async function debugContract() {
  console.log('🔍 Debugging Frame Wars Contract');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

  console.log('📍 Contract Address:', CONTRACT_ADDRESS);
  console.log('🌐 Network: Arbitrum Sepolia\n');

  // Test each function
  const tests = [
    { name: 'get_owner', fn: () => contract.get_owner() },
    { name: 'get_battle_count', fn: () => contract.get_battle_count() },
    { name: 'get_photo_count', fn: () => contract.get_photo_count() },
    { name: 'get_platform_fee_bps', fn: () => contract.get_platform_fee_bps() },
  ];

  for (const test of tests) {
    try {
      console.log(`\n🧪 Testing: ${test.name}()`);
      const result = await test.fn();
      console.log(`   ✅ Success: ${result.toString()}`);
    } catch (error) {
      console.log(`   ❌ Failed: ${error.message}`);
      
      if (error.message.includes('execution reverted')) {
        console.log(`   💡 This usually means the function reverts or contract isn't initialized`);
      }
    }
  }

  // Check if contract has code
  console.log('\n\n🔍 Checking contract bytecode...');
  const code = await provider.getCode(CONTRACT_ADDRESS);
  
  if (code === '0x') {
    console.log('❌ No code at address! Contract not deployed or wrong address.');
  } else {
    console.log(`✅ Contract has code (${code.length} bytes)`);
  }

  // Check if init was called
  console.log('\n\n🔍 Checking initialization...');
  try {
    const owner = await contract.get_owner();
    if (owner === ethers.ZeroAddress) {
      console.log('❌ Owner is zero address - contract NOT initialized');
      console.log('💡 You need to call init() function');
    } else {
      console.log(`✅ Contract is initialized`);
      console.log(`   Owner: ${owner}`);
    }
  } catch (error) {
    console.log('❌ Cannot read owner - contract might not be initialized');
    console.log(`   Error: ${error.message}`);
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

debugContract().catch(console.error);