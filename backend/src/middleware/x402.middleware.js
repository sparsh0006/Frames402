import x402Service from "../services/x402.service.js";
import { CONFIG } from "../config/constants.js";

/**
 * x402 Payment Middleware
 * Intercepts requests and requires payment via HTTP 402
 */


/**
 * Require payment for endpoint
 * Usage: app.post('/api/photo', requirePayment('0.001', 'Photo submission'), handler)
 */


export function requirePayment(amountEth, description) {
  return async (req, res, next) => {
    // No payment provided → send 402
    if (!x402Service.hasPaymentProof(req)) {
      const response = x402Service.createPaymentResponse(
        req,
        amountEth,
        description
      );
      return res.status(response.status).json(response.body);
    }

    const txHash = x402Service.getPaymentTx(req);

    const result = await x402Service.verifyPayment(
      txHash,
      amountEth,
      CONFIG.X402_WALLET_ADDRESS
    );

    if (!result.valid) {
      return res.status(402).json({
        error: "Invalid payment",
        details: result.error,
      });
    }

    // Attach verified payment info
    req.payment = result;
    next();
  };
}


/**
 * Optional payment (for features that work with/without payment)
 */
export const optionalPayment = (amount, description) => {
  return async (req, res, next) => {
    try {
      if (x402Service.hasPaymentProof(req)) {
        const paymentTx = x402Service.getPaymentTx(req);
        const recipient = req.body.recipient || process.env.X402_WALLET_ADDRESS;
        const verification = await x402Service.verifyPayment(paymentTx, amount, recipient);
        
        if (verification.valid) {
          req.payment = verification;
          req.isPaid = true;
        } else {
          req.isPaid = false;
        }
      } else {
        req.isPaid = false;
      }

      next();
    } catch (error) {
      req.isPaid = false;
      next();
    }
  };
};

export default { requirePayment, optionalPayment };