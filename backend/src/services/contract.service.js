import { CONFIG } from '../config/constants.js';

class ContractService {
  constructor() {
    console.log('⚠️ Frame Wars Service: Running in MOCK mode.');
    this.mockState = {
      battles: [
        {
          id: '1',
          theme: 'Cyberpunk City',
          startTime: Math.floor(Date.now() / 1000).toString(),
          endTime: Math.floor((Date.now() + 86400000) / 1000).toString(),
          resolved: false,
          winningPhotoId: '0',
          totalPot: '0.05',
          entryFee: '0.001'
        },
        {
          id: '2',
          theme: 'Nature Strikes Back',
          startTime: Math.floor(Date.now() / 1000 - 3600).toString(),
          endTime: Math.floor((Date.now() + 172800000) / 1000).toString(),
          resolved: false,
          winningPhotoId: '0',
          totalPot: '0.12',
          entryFee: '0.001'
        }
      ],
      photos: []
    };
  }

  // ... (createBattle stays same) ...
  async createBattle(theme, durationSeconds = CONFIG.DEFAULT_BATTLE_DURATION) {
    const id = (this.mockState.battles.length + 1).toString();
    const now = Math.floor(Date.now() / 1000);
    this.mockState.battles.push({
      id,
      theme,
      startTime: now.toString(),
      endTime: (now + parseInt(durationSeconds)).toString(),
      resolved: false,
      winningPhotoId: '0',
      totalPot: '0',
      entryFee: '0.001'
    });
    return { success: true, battleId: id, theme, txHash: '0xmock_tx_' + Date.now() };
  }

  async submitPhoto(battleId, ipfsHash, entryFeeEth) {
    const id = (this.mockState.photos.length + 1).toString();
    
    this.mockState.photos.push({
      id,
      battleId: battleId.toString(),
      submitter: '0xMockUser' + Math.floor(Math.random() * 1000),
      ipfsHash,
      totalBets: '0',
      // ✅ FIX: Ensure score is Number
      aiScore: parseFloat((Math.random() * 10).toFixed(1)),
      aiCategory: ['epic', 'based', 'mid', 'cringe'][Math.floor(Math.random() * 4)],
      aiVibeCheck: '🔥 Verified',
      aiCommentary: 'A minimalist design featuring a dark, gradient circle centered on a soft pink background, evoking calm and balance.'
    });

    const battle = this.mockState.battles.find(b => b.id.toString() === battleId.toString());
    if (battle) {
      battle.totalPot = (parseFloat(battle.totalPot) + parseFloat(entryFeeEth)).toString();
    }

    return { success: true, photoId: id, battleId, ipfsHash };
  }

  // ... (placeBet, getBattleCount, etc. stay same) ...
  async placeBet(photoId, betAmountEth) {
    const photo = this.mockState.photos.find(p => p.id.toString() === photoId.toString());
    if (!photo) return { success: false, error: "Photo not found" };

    photo.totalBets = (parseFloat(photo.totalBets) + parseFloat(betAmountEth)).toString();

    const battle = this.mockState.battles.find(b => b.id.toString() === photo.battleId.toString());
    if (battle) {
      battle.totalPot = (parseFloat(battle.totalPot) + parseFloat(betAmountEth)).toString();
    }

    return { success: true, txHash: '0xmock_bet_' + Date.now() };
  }

  async getBattleCount() { return this.mockState.battles.length.toString(); }
  
  async getBattle(battleId) {
    const battle = this.mockState.battles.find(b => b.id.toString() === battleId.toString());
    if (!battle) return { id: battleId, theme: 'Unknown', totalPot: '0' };
    const photos = this.mockState.photos.filter(p => p.battleId.toString() === battleId.toString());
    return { ...battle, photos };
  }

  async getPhoto(photoId) {
    const photo = this.mockState.photos.find(p => p.id.toString() === photoId.toString());
    return photo || { id: photoId, totalBets: '0' };
  }

  async resolveBattle(battleId) {
    const battle = this.mockState.battles.find(b => b.id.toString() === battleId.toString());
    if(battle) {
        battle.resolved = true;
        battle.winningPhotoId = this.mockState.photos.find(p => p.battleId === battleId)?.id || '0';
        return { success: true, winningPhotoId: battle.winningPhotoId, totalPot: battle.totalPot };
    }
    return { success: false };
  }
}

export default new ContractService();