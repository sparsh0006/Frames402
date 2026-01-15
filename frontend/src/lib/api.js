import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response?.status === 402) {
      // Handle x402 payment required
      return Promise.reject({
        paymentRequired: true,
        payment: error.response.data.payment,
        ...error.response.data
      });
    }
    
    return Promise.reject(error.response?.data || error);
  }
);

const apiService = {
  // Battles
  async getBattles() {
    return api.get('/battles');
  },

  async getBattle(id) {
    return api.get(`/battles/${id}`);
  },

  async createBattle(theme, duration) {
    return api.post('/battles', { theme, duration });
  },

  async resolveBattle(id) {
    return api.post(`/battles/${id}/resolve`);
  },

  // Photos
  async submitPhoto(battleId, photoFile, paymentTx) {
    const formData = new FormData();
    formData.append('photo', photoFile);
    formData.append('battleId', battleId);
    if (paymentTx) {
      formData.append('paymentTx', paymentTx);
    }

    return api.post('/photos/submit', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  async getPhoto(id) {
    return api.get(`/photos/${id}`);
  },

  async placeBet(photoId, amount, paymentTx) {
    return api.post(`/photos/${photoId}/bet`, {
      amount,
      paymentTx,
    });
  },

  async analyzePhoto(photoId) {
    return api.post(`/photos/${photoId}/analyze`);
  },

  // x402 Payment Handling
  async handlePaymentRequired(error, paymentTx) {
    if (error.paymentRequired && error.payment) {
      // Client should handle x402 payment here
      // This is a placeholder for the actual payment flow
      return {
        shouldPay: true,
        paymentDetails: error.payment
      };
    }
    return null;
  }
};

export default apiService;