import x402Service from "../services/x402.service.js";
import { CONFIG } from "../config/constants.js";

export function requirePayment(amountEth, description) {
  return async (req, res, next) => {
    const txHash = x402Service.getPaymentTx(req);

    // If frontend didn't send a hash, ask for money
    if (!txHash) {
      const response = x402Service.createPaymentResponse(req, amountEth, description);
      return res.status(response.status).json(response.body);
    }

    // If hash exists, approve immediately via mock service
    const result = await x402Service.verifyPayment(txHash, amountEth, CONFIG.X402_WALLET_ADDRESS);

    if (result.valid) {
      req.payment = result;
      next();
    } else {
      return res.status(402).json({ error: "Invalid payment format" });
    }
  };
}

export const optionalPayment = (amount, description) => {
  return async (req, res, next) => {
    req.isPaid = !!x402Service.getPaymentTx(req);
    next();
  };
};

export default { requirePayment, optionalPayment };