'use client';

import { useState } from 'react';
import { Star, TrendingUp, User, MessageSquare } from 'lucide-react';
import Image from 'next/image';
import BetModal from './BetModal';

export default function PhotoCard({ photo, rank, onBet }) {
  const [showBetModal, setShowBetModal] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'epic':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'based':
        return 'text-purple-400 bg-purple-500/20 border-purple-500/30';
      case 'mid':
        return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
      case 'cringe':
        return 'text-red-400 bg-red-500/20 border-red-500/30';
      default:
        return 'text-slate-400 bg-slate-500/20 border-slate-500/30';
    }
  };

  const getCategoryEmoji = (category) => {
    switch (category?.toLowerCase()) {
      case 'epic': return '🔥';
      case 'based': return '😎';
      case 'mid': return '👌';
      case 'cringe': return '😬';
      default: return '📸';
    }
  };

  const handleBet = (amount) => {
    if (onBet) {
      onBet(photo.id, amount);
    }
    setShowBetModal(false);
  };

  return (
    <>
      <div className="card card-hover group relative overflow-hidden">
        {/* Rank Badge */}
        {rank && rank <= 3 && (
          <div className="absolute top-4 left-4 z-10">
            <div className={`
              w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
              ${rank === 1 ? 'bg-yellow-500 text-yellow-900' : ''}
              ${rank === 2 ? 'bg-slate-400 text-slate-900' : ''}
              ${rank === 3 ? 'bg-orange-600 text-orange-100' : ''}
            `}>
              #{rank}
            </div>
          </div>
        )}

        {/* AI Category Badge */}
        <div className="absolute top-4 right-4 z-10">
          <span className={`badge ${getCategoryColor(photo.aiCategory)}`}>
            {getCategoryEmoji(photo.aiCategory)} {photo.aiCategory || 'Mid'}
          </span>
        </div>

        {/* Photo Image */}
        <div className="relative w-full h-64 bg-slate-900 rounded-lg overflow-hidden mb-4">
          {!imageError ? (
            <Image
              src={photo.ipfsUrl || '/placeholder.jpg'}
              alt={`Photo #${photo.id}`}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-500">
              <div className="text-center">
                <div className="text-6xl mb-2">📸</div>
                <p className="text-sm">Image not available</p>
              </div>
            </div>
          )}

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <button
                onClick={() => setShowBetModal(true)}
                className="w-full btn-primary"
              >
                💰 Place Bet
              </button>
            </div>
          </div>
        </div>

        {/* AI Score */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-pink-400" />
              <span className="text-sm text-slate-400">AI Score</span>
            </div>
            <div className="text-2xl font-bold text-pink-400">
              {photo.aiScore?.toFixed(1) || '5.0'}/10
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((photo.aiScore || 5) / 10) * 100}%` }}
            />
          </div>
        </div>

        {/* AI Commentary */}
        {photo.aiCommentary && (
          <div className="bg-slate-900/50 rounded-lg p-3 mb-4 border border-slate-700">
            <div className="flex items-start gap-2">
              <MessageSquare className="w-4 h-4 text-purple-400 mt-1 flex-shrink-0" />
              <p className="text-sm text-slate-300 italic">
                "{photo.aiCommentary}"
              </p>
            </div>
          </div>
        )}

        {/* Vibe Check */}
        {photo.aiVibeCheck && (
          <div className="text-center mb-4">
            <div className="inline-block bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg px-4 py-2 border border-purple-500/30">
              <p className="text-sm font-semibold text-purple-300">
                {photo.aiVibeCheck}
              </p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-green-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs">Total Bets</span>
            </div>
            <div className="text-lg font-bold">
              ${parseFloat(photo.totalBets || 0).toFixed(3)}
            </div>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-400 mb-1">
              <User className="w-4 h-4" />
              <span className="text-xs">Submitter</span>
            </div>
            <div className="text-xs font-mono">
              {photo.submitter ? `${photo.submitter.slice(0, 6)}...${photo.submitter.slice(-4)}` : 'Unknown'}
            </div>
          </div>
        </div>

        {/* Bet Button (mobile) */}
        <button
          onClick={() => setShowBetModal(true)}
          className="w-full btn-primary mt-4 md:hidden"
        >
          💰 Place Bet
        </button>
      </div>

      {/* Bet Modal */}
      {showBetModal && (
        <BetModal
          photo={photo}
          onClose={() => setShowBetModal(false)}
          onBet={handleBet}
        />
      )}
    </>
  );
}