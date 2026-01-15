import express from 'express';
import contractService from '../services/contract.service.js';
import aiService from '../services/ai.service.js';

const router = express.Router();

/**
 * GET /api/battles
 * Get all battles
 */
router.get('/', async (req, res) => {
  try {
    const battleCount = await contractService.getBattleCount();
    const battles = [];

    for (let i = 1; i <= parseInt(battleCount); i++) {
      const battle = await contractService.getBattle(i);
      battles.push(battle);
    }

    res.json({
      success: true,
      count: battles.length,
      battles
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch battles',
      details: error.message
    });
  }
});

/**
 * GET /api/battles/:id
 * Get specific battle details
 */
router.get('/:id', async (req, res) => {
  try {
    const battleId = req.params.id;
    const battle = await contractService.getBattle(battleId);

    res.json({
      success: true,
      battle
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch battle',
      details: error.message
    });
  }
});

/**
 * POST /api/battles
 * Create new battle (admin only for hackathon)
 */
router.post('/', async (req, res) => {
  try {
    const { theme, duration } = req.body;

    if (!theme) {
      return res.status(400).json({
        error: 'Theme is required'
      });
    }

    const result = await contractService.createBattle(theme, duration);

    res.status(201).json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create battle',
      details: error.message
    });
  }
});

/**
 * POST /api/battles/:id/resolve
 * Resolve battle and determine winner
 */
router.post('/:id/resolve', async (req, res) => {
  try {
    const battleId = req.params.id;
    
    const result = await contractService.resolveBattle(battleId);

    // Generate AI summary
    const battle = await contractService.getBattle(battleId);
    const summary = await aiService.generateBattleSummary({
      theme: battle.theme,
      photoCount: 0, // You'd fetch this from somewhere
      winnerId: result.winningPhotoId,
      totalPot: result.totalPot
    });

    res.json({
      success: true,
      ...result,
      summary: summary.summary
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to resolve battle',
      details: error.message
    });
  }
});

export default router;