'use client';

import { useState } from 'react';
import { X, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function BetModal({ photo, onClose, onBet }) {
  const [betAmount, setBetAmount] = useState('0.001');
  const [processing, setProcessing] = useState(false);

  const quickAmounts = ['0.001', '0.005', '0.01', '0.05'];
  const currentBets = parseFloat(photo.totalBets || 0);

  const handleSubmit = async () => {
    setProcessing(true);
    await onBet(betAmount);
    setProcessing(false);
  };

  const imgSrc = photo.url || photo.ipfsUrl || '/placeholder.jpg';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Place Bet</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded"><X className="w-5 h-5" /></button>
        </div>

        {/* Photo Preview */}
        <div className="relative h-48 w-full rounded-lg overflow-hidden mb-6 bg-slate-800">
          <Image src={imgSrc} alt="Target" fill className="object-cover" />
        </div>

        {/* Amount Selection */}
        <div className="space-y-4 mb-6">
          <label className="text-sm text-slate-400">Select Amount (ETH)</label>
          <div className="grid grid-cols-4 gap-2">
            {quickAmounts.map((amt) => (
              <button
                key={amt}
                onClick={() => setBetAmount(amt)}
                className={`py-2 rounded-lg text-sm font-medium transition ${
                  betAmount === amt ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            className="input-field w-full text-center font-mono"
            placeholder="Custom Amount"
          />
        </div>

        {/* Stats */}
        <div className="bg-slate-800/50 p-4 rounded-lg mb-6 text-sm">
          <div className="flex justify-between mb-2">
            <span className="text-slate-400">Current Pool</span>
            <span className="font-mono">{currentBets.toFixed(4)} ETH</span>
          </div>
          <div className="flex justify-between text-green-400">
            <span>Potential Win Share</span>
            <span>{((parseFloat(betAmount) / (currentBets + parseFloat(betAmount))) * 100).toFixed(1)}%</span>
          </div>
        </div>

        {/* Action */}
        <button
          onClick={handleSubmit}
          disabled={processing || !betAmount}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {processing ? <Loader2 className="animate-spin" /> : <TrendingUp className="w-4 h-4" />}
          Bet {betAmount} ETH
        </button>

      </div>
    </div>
  );
}