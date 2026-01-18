import { CONFIG } from "../config/constants.js";

/**
 * MOCK x402 Service
 * Accepts ANY transaction hash as valid payment.
 */
class X402Service {
  
  async verifyPayment(txHash, expectedAmountEth, recipient) {
    console.log(`[Mock x402] 🟢 Verifying Payment: ${txHash}`);
    
    // Simulate network delay
    await new Promise(r => setTimeout(r, 200));

    // If a hash exists, we approve it instantly
    if (txHash && txHash.startsWith('0x')) {
      return {
        valid: true,
        amount: expectedAmountEth,
        txHash: txHash
      };
    }

    return { valid: false, error: "Missing transaction hash" };
  }

  createPaymentResponse(req, amountEth, description) {
    return {
      status: 402,
      body: {
        error: "Payment Required",
        payment: {
          recipient: CONFIG.X402_WALLET_ADDRESS,
          amount: amountEth,
          currency: "ETH"
        }
      }
    };
  }

  hasPaymentProof(req) {
    return Boolean(req.headers["payment-tx"] || req.body?.paymentTx);
  }

  getPaymentTx(req) {
    return req.headers["payment-tx"] || req.body?.paymentTx;
  }
}

export default new X402Service();