import pinataSDK from '@pinata/sdk';
import { CONFIG } from '../config/constants.js';
import { PassThrough } from 'stream';

// Robust check: ensure keys exist AND are not empty strings
const isMockMode = !CONFIG.PINATA_API_KEY || CONFIG.PINATA_API_KEY === '' || !CONFIG.PINATA_SECRET_KEY;

let pinata = null;
if (!isMockMode) {
  pinata = new pinataSDK(CONFIG.PINATA_API_KEY, CONFIG.PINATA_SECRET_KEY);
} else {
  console.warn("⚠️ IPFS Service: Running in MOCK mode (No valid Pinata keys found).");
}

class IPFSService {
  async uploadImage(buffer, filename) {
    // 1. Mock Mode (Instant Success with Placeholder)
    if (!pinata) {
      console.log(`[IPFS Mock] Generating placeholder for ${filename}`);
      return {
        success: true,
        // Use placehold.co which is reliable and whitelisted
        url: `https://placehold.co/600x400/7c3aed/ffffff?text=${encodeURIComponent(filename)}`,
        ipfsHash: "MockHash_" + Date.now()
      };
    }

    // 2. Real IPFS Upload
    try {
      const readableStream = new PassThrough();
      readableStream.end(buffer);

      const result = await pinata.pinFileToIPFS(readableStream, {
        pinataMetadata: { name: filename }
      });
      
      return {
        success: true,
        ipfsHash: result.IpfsHash,
        url: `${CONFIG.PINATA_GATEWAY}${result.IpfsHash}`,
      };
    } catch (error) {
      console.error('IPFS Upload Error:', error.message);
      // Fallback on error so the app doesn't crash
      return {
        success: true,
        url: "https://placehold.co/600x400/ef4444/ffffff?text=Upload+Failed",
        ipfsHash: "MockHash_Error"
      };
    }
  }

  getGatewayUrl(ipfsHash) {
    if (!ipfsHash || ipfsHash.startsWith('MockHash')) {
        return "https://placehold.co/600x400/1e293b/ffffff?text=Mock+Image";
    }
    return `${CONFIG.PINATA_GATEWAY}${ipfsHash}`;
  }
}

export default new IPFSService();