import { ethers } from "ethers";
import { CONFIG } from "../config/constants.js";

/**
 * ETH-based x402-style Payment Service
 * (Hackathon-safe, no SDK, no USDC)
 */
class X402Service {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(
      CONFIG.ARBITRUM_RPC_URL,
      CONFIG.CHAIN_ID
    );
  }

  /**
   * Generate x402-style payment request (ETH)
   */
  generatePaymentRequest(amountEth, description, metadata = {}) {
    const paymentRequest = {
      protocol: "x402",
      version: "2.0",
      network: "arbitrum-sepolia",
      currency: "ETH",
      recipient: CONFIG.X402_WALLET_ADDRESS,
      amount: amountEth,
      description,
      metadata: {
        ...metadata,
        timestamp: Date.now(),
        expiresAt: Date.now() + 15 * 60 * 1000, // 15 min
      },
    };

    const encoded = Buffer.from(
      JSON.stringify(paymentRequest)
    ).toString("base64");

    return {
      paymentRequest,
      encoded,
      headers: {
        "PAYMENT-REQUIRED": encoded,
        "Accept-Payment": "eth",
      },
    };
  }

  /**
   * Verify ETH payment transaction
   */
  async verifyPayment(txHash, expectedAmountEth, recipient) {
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      if (!receipt || receipt.status !== 1) {
        return { valid: false, error: "Transaction not found or failed" };
      }

      const tx = await this.provider.getTransaction(txHash);
      if (!tx) {
        return { valid: false, error: "Transaction not found" };
      }

      if (!tx.to || tx.to.toLowerCase() !== recipient.toLowerCase()) {
        return { valid: false, error: "Invalid payment recipient" };
      }

      const required = ethers.parseEther(expectedAmountEth);
      if (tx.value < required) {
        return { valid: false, error: "Insufficient ETH sent" };
      }

      return {
        valid: true,
        from: tx.from,
        to: tx.to,
        amount: ethers.formatEther(tx.value),
        txHash,
        blockNumber: receipt.blockNumber,
      };
    } catch (error) {
      console.error("ETH payment verification error:", error);
      return { valid: false, error: error.message };
    }
  }

  /**
   * Create HTTP 402 response
   */
  createPaymentResponse(req, amountEth, description) {
    const { paymentRequest, encoded, headers } =
      this.generatePaymentRequest(amountEth, description, {
        endpoint: req.originalUrl,
        method: req.method,
      });

    return {
      status: 402,
      headers,
      body: {
        error: "Payment Required",
        payment: paymentRequest,
      },
    };
  }

  /**
   * Check if request includes payment proof
   */
  hasPaymentProof(req) {
    return Boolean(req.headers["payment-tx"] || req.body?.paymentTx);
  }

  /**
   * Extract transaction hash
   */
  getPaymentTx(req) {
    return req.headers["payment-tx"] || req.body?.paymentTx;
  }
}

export default new X402Service();
