import express from 'express';
import multer from 'multer';
import ipfsService from '../services/ipfs.service.js';
import aiService from '../services/ai.service.js';
import contractService from '../services/contract.service.js';
import { requirePayment } from '../middleware/x402.middleware.js';
import { CONFIG } from '../config/constants.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images allowed.'));
    }
  }
});

/**
 * POST /api/photos/submit
 * Submit photo to battle
 * Requires x402 payment of entry fee (0.001 ETH)
 */
router.post(
  '/submit',
  upload.single('photo'),
  requirePayment(CONFIG.ENTRY_FEE, 'Photo submission entry fee'),
  async (req, res) => {
    try {
      const { battleId } = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: 'Photo file is required' });
      }

      if (!battleId) {
        return res.status(400).json({ error: 'Battle ID is required' });
      }

      // 1. Upload to IPFS
      const ipfsResult = await ipfsService.uploadImage(
        file.buffer,
        file.originalname
      );

      if (!ipfsResult.success) {
        return res.status(500).json({ error: 'Failed to upload to IPFS' });
      }

      // 2. Get AI analysis
      const battle = await contractService.getBattle(battleId);
      const aiAnalysis = await aiService.analyzePhoto(
        ipfsResult.ipfsHash,
        battle.theme
      );

      // 3. Submit to contract
      // Note: In production, user submits via frontend
      // For hackathon, backend can submit on behalf
      const contractResult = await contractService.submitPhoto(
        battleId,
        ipfsResult.ipfsHash,
        CONFIG.ENTRY_FEE
      );

      res.status(201).json({
        success: true,
        photo: {
          ...contractResult,
          ipfsUrl: ipfsResult.url,
          ai: aiAnalysis
        },
        payment: req.payment
      });

    } catch (error) {
      console.error('Photo submission error:', error);
      res.status(500).json({
        error: 'Failed to submit photo',
        details: error.message
      });
    }
  }
);

/**
 * POST /api/photos/:id/bet
 * Place bet on a photo
 * Requires x402 payment (0.001 ETH minimum)
 */
router.post(
  '/:id/bet',
  requirePayment(CONFIG.MIN_BET, 'Place bet on photo'),
  async (req, res) => {
    try {
      const photoId = req.params.id;
      const { amount } = req.body;

      if (!amount || parseFloat(amount) < 0.001) {
        return res.status(400).json({
          error: 'Minimum bet is 0.001 ETH'
        });
      }

      // Place bet via contract
      const result = await contractService.placeBet(photoId, amount);

      res.json({
        success: true,
        ...result,
        payment: req.payment
      });

    } catch (error) {
      console.error('Bet placement error:', error);
      res.status(500).json({
        error: 'Failed to place bet',
        details: error.message
      });
    }
  }
);

/**
 * GET /api/photos/:id
 * Get photo details
 */
router.get('/:id', async (req, res) => {
  try {
    const photoId = req.params.id;
    const photo = await contractService.getPhoto(photoId);

    // Get IPFS URL
    const ipfsUrl = ipfsService.getGatewayUrl(photo.ipfsHash);

    res.json({
      success: true,
      photo: {
        ...photo,
        ipfsUrl
      }
    });

  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch photo',
      details: error.message
    });
  }
});

/**
 * POST /api/photos/:id/analyze
 * Re-analyze photo with AI (for testing)
 */
router.post('/:id/analyze', async (req, res) => {
  try {
    const photoId = req.params.id;
    const photo = await contractService.getPhoto(photoId);
    const battle = await contractService.getBattle(photo.battleId);

    const analysis = await aiService.analyzePhoto(
      photo.ipfsHash,
      battle.theme
    );

    res.json({
      success: true,
      photoId,
      analysis
    });

  } catch (error) {
    res.status(500).json({
      error: 'Failed to analyze photo',
      details: error.message
    });
  }
});

export default router;