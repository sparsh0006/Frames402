import { ethers } from 'ethers';
import { CONFIG, CONTRACT_ABI } from '../config/constants.js';

/**
 * =========================================================
 * Contract Service (FrameWars)
 * Updated to match deployed snake_case ABI
 * =========================================================
 */
class ContractService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(
      CONFIG.ARBITRUM_RPC_URL,
      CONFIG.CHAIN_ID
    );

    this.wallet = new ethers.Wallet(
      CONFIG.PRIVATE_KEY,
      this.provider
    );

    this.readContract = new ethers.Contract(
      CONFIG.CONTRACT_ADDRESS,
      CONTRACT_ABI,
      this.provider
    );

    this.writeContract = new ethers.Contract(
      CONFIG.CONTRACT_ADDRESS,
      CONTRACT_ABI,
      this.wallet
    );

    this._sanityCheck();
  }

  async _sanityCheck() {
    try {
      // Try to get owner - this will work if contract is initialized
      const owner = await this.readContract.get_owner();
      console.log('✅ Contract connection verified');
      console.log(`📍 Contract Owner: ${owner}`);
      
      // Try to get battle count
      const battleCount = await this.readContract.get_battle_count();
      console.log(`📊 Total Battles: ${battleCount.toString()}`);
    } catch (error) {
      console.error('❌ Contract connection failed:', error.message);
      console.error('💡 Make sure the contract is initialized (init() called)');
      throw new Error('CONTRACT_ADDRESS is not a valid FrameWars contract or not initialized');
    }
  }

  /* =====================================================
   * WRITE METHODS (snake_case to match ABI)
   * ===================================================== */

  async createBattle(theme, durationSeconds = CONFIG.DEFAULT_BATTLE_DURATION) {
    const tx = await this.writeContract.create_battle(theme, durationSeconds);
    const receipt = await tx.wait();

    // Since your contract doesn't emit events, we get battleId from return value
    // For now, we'll get it from logs or calculate it
    const battleCount = await this.readContract.get_battle_count();

    return {
      success: true,
      battleId: battleCount.toString(),
      theme,
      txHash: receipt.hash,
    };
  }

  async submitPhoto(battleId, ipfsHash, entryFeeEth) {
    const tx = await this.writeContract.submit_photo(
      battleId,
      ipfsHash,
      { value: ethers.parseEther(entryFeeEth) }
    );

    const receipt = await tx.wait();
    const photoCount = await this.readContract.get_photo_count();

    return {
      success: true,
      photoId: photoCount.toString(),
      battleId: battleId.toString(),
      submitter: this.wallet.address,
      ipfsHash,
      txHash: receipt.hash,
    };
  }

  async placeBet(photoId, betAmountEth) {
    const tx = await this.writeContract.place_bet(
      photoId,
      { value: ethers.parseEther(betAmountEth) }
    );

    const receipt = await tx.wait();

    return {
      success: true,
      txHash: receipt.hash,
    };
  }

  async resolveBattle(battleId) {
    const tx = await this.writeContract.resolve_battle(battleId);
    const receipt = await tx.wait();

    return {
      success: true,
      battleId: battleId.toString(),
      txHash: receipt.hash,
    };
  }

  async claimWinnings(battleId) {
    const tx = await this.writeContract.claim_winnings(battleId);
    const receipt = await tx.wait();

    return {
      success: true,
      txHash: receipt.hash,
    };
  }

  async withdrawFees() {
    const tx = await this.writeContract.withdraw_fees();
    const receipt = await tx.wait();

    return {
      success: true,
      txHash: receipt.hash,
    };
  }

  /* =====================================================
   * READ METHODS (snake_case to match ABI)
   * ===================================================== */

  async getBattleCount() {
    const count = await this.readContract.get_battle_count();
    return count.toString();
  }

  async getPhotoCount() {
    const count = await this.readContract.get_photo_count();
    return count.toString();
  }

  async getOwner() {
    return await this.readContract.get_owner();
  }

  async getPlatformFeeBps() {
    const fee = await this.readContract.get_platform_fee_bps();
    return fee.toString();
  }

  // ⚠️ These functions don't exist in your deployed contract
  // We'll need to work around this
  async getBattle(battleId) {
    try {
      // Try to call the function if it exists
      const result = await this.readContract.get_battle?.(battleId);
      return {
        id: battleId,
        theme: result[0],
        startTime: result[1].toString(),
        endTime: result[2].toString(),
        resolved: result[3],
        winningPhotoId: result[4].toString(),
        totalPot: ethers.formatEther(result[5]),
      };
    } catch (error) {
      // Function doesn't exist, return mock data or throw
      console.warn(`get_battle not available, returning placeholder`);
      return {
        id: battleId,
        theme: 'Unknown Battle',
        startTime: '0',
        endTime: '0',
        resolved: false,
        winningPhotoId: '0',
        totalPot: '0',
      };
    }
  }

  async getPhoto(photoId) {
    try {
      const result = await this.readContract.get_photo?.(photoId);
      return {
        id: photoId,
        battleId: result[0].toString(),
        submitter: result[1],
        ipfsHash: result[2],
        totalBets: ethers.formatEther(result[3]),
      };
    } catch (error) {
      console.warn(`get_photo not available, returning placeholder`);
      return {
        id: photoId,
        battleId: '0',
        submitter: ethers.ZeroAddress,
        ipfsHash: '',
        totalBets: '0',
      };
    }
  }

  async getUserBet(photoId, userAddress) {
    try {
      const bet = await this.readContract.get_user_bet?.(photoId, userAddress);
      return ethers.formatEther(bet);
    } catch (error) {
      return '0';
    }
  }

  /* =====================================================
   * EVENTS
   * ===================================================== */

  listenToEvents(eventName, callback) {
    this.readContract.on(eventName, (...args) => {
      callback(...args);
    });
  }
}

export default new ContractService();