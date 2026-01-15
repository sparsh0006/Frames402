import pinataSDK from '@pinata/sdk';
import { CONFIG } from '../config/constants.js';

const pinata = new pinataSDK(CONFIG.PINATA_API_KEY, CONFIG.PINATA_SECRET_KEY);

class IPFSService {
  /**
   * Upload image buffer to IPFS via Pinata
   */
  async uploadImage(buffer, filename) {
    try {
      const options = {
        pinataMetadata: {
          name: filename,
          keyvalues: {
            app: 'frame-wars',
            type: 'battle-photo',
            uploadedAt: new Date().toISOString()
          }
        },
        pinataOptions: {
          cidVersion: 0
        }
      };

      const result = await pinata.pinFileToIPFS(buffer, options);
      
      return {
        success: true,
        ipfsHash: result.IpfsHash,
        url: `${CONFIG.PINATA_GATEWAY}${result.IpfsHash}`,
        size: result.PinSize
      };
    } catch (error) {
      console.error('IPFS upload error:', error);
      throw new Error(`Failed to upload to IPFS: ${error.message}`);
    }
  }

  /**
   * Upload JSON metadata to IPFS
   */
  async uploadMetadata(metadata) {
    try {
      const options = {
        pinataMetadata: {
          name: `metadata-${Date.now()}.json`,
        },
      };

      const result = await pinata.pinJSONToIPFS(metadata, options);
      
      return {
        success: true,
        ipfsHash: result.IpfsHash,
        url: `${CONFIG.PINATA_GATEWAY}${result.IpfsHash}`
      };
    } catch (error) {
      console.error('Metadata upload error:', error);
      throw new Error(`Failed to upload metadata: ${error.message}`);
    }
  }

  /**
   * Get IPFS gateway URL for a hash
   */
  getGatewayUrl(ipfsHash) {
    return `${CONFIG.PINATA_GATEWAY}${ipfsHash}`;
  }

  /**
   * Test Pinata connection
   */
  async testConnection() {
    try {
      const result = await pinata.testAuthentication();
      return { success: true, ...result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Unpin file from IPFS (cleanup)
   */
  async unpinFile(ipfsHash) {
    try {
      await pinata.unpin(ipfsHash);
      return { success: true };
    } catch (error) {
      console.error('Unpin error:', error);
      return { success: false, error: error.message };
    }
  }
}

export default new IPFSService();