import express from 'express';
import contractService from '../services/contract.service.js';
import x402Service from '../services/x402.service.js'; // Import x402
import { CONFIG } from '../config/constants.js';

const router = express.Router();

// ... existing GET routes (getBattles, getBattle) ...
router.get('/', async (req, res) => {
  try {
    const battleCount = await contractService.getBattleCount();
    const battles = [];
    for (let i = 1; i <= parseInt(battleCount); i++) {
      const battle = await contractService.getBattle(i);
      battles.push(battle);
    }
    res.json({ success: true, count: battles.length, battles });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const battle = await contractService.getBattle(req.params.id);
    res.json({ success: true, battle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/battles
 * Create new battle with payment verification
 */
router.post('/', async (req, res) => {
  try {
    const { theme, duration, paymentTx } = req.body;

    if (!theme) return res.status(400).json({ error: 'Theme is required' });

    // 1. Verify Payment (Mocked but checks hash)
    if (paymentTx) {
      await x402Service.verifyPayment(paymentTx, "0.005", CONFIG.X402_WALLET_ADDRESS);
    }

    // 2. Create in memory
    const result = await contractService.createBattle(theme, duration);

    res.status(201).json({
      success: true,
      ...result,
      txHash: paymentTx
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create battle',
      details: error.message
    });
  }
});

// ... existing resolve route ...
router.post('/:id/resolve', async (req, res) => {
    try {
      const result = await contractService.resolveBattle(req.params.id);
      res.json({ success: true, ...result });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
});

export default router;