'use client';

import { useState } from 'react';
import { X, DollarSign, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function BetModal({ photo, onClose, onBet }) {
  const [betAmount, setBetAmount] = useState('0.01');
  const [customAmount, setCustomAmount] = useState('');
  const [processing, setProcessing] = useState(false);

  const quickAmounts = ['0.01', '0.05', '0.10', '0.50'];
  const currentBets = parseFloat(photo.totalBets || 0);

  const handleQuickAmount = (amount) => {
    setBetAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmount = (value) => {
    setCustomAmount(value);
    setBetAmount(value);
  };

  const calculatePotentialWinnings = () => {
    const bet = parseFloat(betAmount || 0);
    const totalPot = currentBets + bet;
    const platformFee = totalPot * 0.05; // 5% fee
    const prizePool = totalPot - platformFee;
    
    // Assuming this photo wins and you're the only better
    // In reality, it's proportional to all bets on winning photo
    return prizePool.toFixed(3);
  };

  const calculateOdds = () => {
    const bet = parseFloat(betAmount || 0);
    const newTotal = currentBets + bet;
    const yourShare = (bet / newTotal) * 100;
    return yourShare.toFixed(1);
  };

  const handleSubmit = async () => {
    const amount = parseFloat(betAmount);
    
    if (!amount || amount < 0.001) {
      return;
    }

    setProcessing(true);
    
    try {
      await onBet(betAmount);
    } catch (error) {
      console.error('Bet error:', error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex justify-between items-center">
          <h3 className="text-2xl font-bold">Place Your Bet</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Photo Preview */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="relative h-64 bg-slate-800 rounded-lg overflow-hidden">
              <Image
                src={photo.ipfsUrl || '/placeholder.jpg'}
                alt={`Photo #${photo.id}`}
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-sm text-slate-400 mb-1">Photo ID</div>
                <div className="text-xl font-bold">#{photo.id}</div>
              </div>

              <div>
                <div className="text-sm text-slate-400 mb-1">AI Score</div>
                <div className="text-2xl font-bold text-pink-400">
                  {photo.aiScore?.toFixed(1) || '5.0'}/10
                </div>
              </div>

              <div>
                <div className="text-sm text-slate-400 mb-1">Current Bets</div>
                <div className="text-xl font-bold text-green-400">
                  ${currentBets.toFixed(3)} USDC
                </div>
              </div>

              {photo.aiVibeCheck && (
                <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-3">
                  <p className="text-sm text-purple-300 font-semibold">
                    {photo.aiVibeCheck}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Bet Amount Selection */}
          <div>
            <label className="text-sm text-slate-400 mb-2 block">
              Select Bet Amount (USDC)
            </label>
            
            {/* Quick amounts */}
            <div className="grid grid-cols-4 gap-3 mb-4">
              {quickAmounts.map((amount) => (
                <button
                  key={amount}
                  onClick={() => handleQuickAmount(amount)}
                  className={`
                    py-3 px-4 rounded-lg font-semibold transition
                    ${betAmount === amount && !customAmount
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }
                  `}
                >
                  ${amount}
                </button>
              ))}
            </div>

            {/* Custom amount */}
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="number"
                step="0.001"
                min="0.001"
                placeholder="Custom amount"
                value={customAmount}
                onChange={(e) => handleCustomAmount(e.target.value)}
                className="input-field pl-10 w-full"
              />
            </div>
          </div>

          {/* Bet Info */}
          <div className="bg-slate-800/50 rounded-lg p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400">Your Bet</span>
              <span className="font-bold">${parseFloat(betAmount || 0).toFixed(3)} USDC</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-slate-400">Your Share if Wins</span>
              <span className="font-bold text-purple-400">{calculateOdds()}%</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-slate-400">Potential Winnings</span>
              <span className="font-bold text-green-400">${calculatePotentialWinnings()} USDC</span>
            </div>

            <div className="border-t border-slate-700 pt-3 mt-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Platform Fee (5%)</span>
                <span className="text-slate-300">
                  ${((currentBets + parseFloat(betAmount || 0)) * 0.05).toFixed(3)}
                </span>
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-200">
                <p className="font-semibold mb-1">Remember:</p>
                <ul className="space-y-1 text-yellow-200/80">
                  <li>• Photo with most total bets wins</li>
                  <li>• Winnings split proportionally among all betters</li>
                  <li>• You can bet multiple times on same photo</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!betAmount || parseFloat(betAmount) < 0.001 || processing}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <TrendingUp className="w-5 h-5" />
                Confirm Bet (${parseFloat(betAmount || 0).toFixed(3)} USDC)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}