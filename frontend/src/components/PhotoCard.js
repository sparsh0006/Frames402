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
      case 'epic': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'based': return 'text-purple-400 bg-purple-500/20 border-purple-500/30';
      default: return 'text-slate-400 bg-slate-500/20 border-slate-500/30';
    }
  };

  const scoreNum = parseFloat(photo.aiScore || 5);
  const displayScore = isNaN(scoreNum) ? '5.0' : scoreNum.toFixed(1);

  // ✅ FIX: Prefer 'url' from backend if available, fallback to IPFS gateway logic
  const imgSrc = photo.url || photo.ipfsUrl || '/placeholder.jpg';

  return (
    <>
      <div className="card card-hover group relative overflow-hidden">
        {/* Rank */}
        {rank && rank <= 3 && (
          <div className="absolute top-4 left-4 z-10">
            <div className="w-8 h-8 bg-yellow-500 text-black rounded-full flex items-center justify-center font-bold">
              #{rank}
            </div>
          </div>
        )}

        {/* Category */}
        <div className="absolute top-4 right-4 z-10">
          <span className={`badge ${getCategoryColor(photo.aiCategory)}`}>
            {photo.aiVibeCheck || '📸 Photo'}
          </span>
        </div>

        {/* Image */}
        <div className="relative w-full h-64 bg-slate-900 rounded-lg overflow-hidden mb-4">
          <Image
            src={imgSrc}
            alt="Battle Photo"
            fill
            className="object-cover"
            onError={() => setImageError(true)}
            unoptimized // Helps with external images in some Next.js configs
          />
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button onClick={() => setShowBetModal(true)} className="btn-primary">
              💰 Bet ETH
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-pink-400">
              <Star className="w-4 h-4" />
              <span className="font-bold">{displayScore}/10</span>
            </div>
            {/* ✅ FIX: ETH Currency */}
            <div className="flex items-center gap-2 text-green-400">
              <TrendingUp className="w-4 h-4" />
              <span className="font-bold">{parseFloat(photo.totalBets || 0).toFixed(4)} ETH</span>
            </div>
          </div>

          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-pink-500 to-purple-500 h-full" style={{ width: `${scoreNum * 10}%` }} />
          </div>

          <p className="text-xs text-slate-400 italic line-clamp-2">
            "{photo.aiCommentary}"
          </p>
        </div>
      </div>

      {showBetModal && (
        <BetModal
          photo={photo}
          onClose={() => setShowBetModal(false)}
          onBet={(amount) => {
            onBet(photo.id, amount);
            setShowBetModal(false);
          }}
        />
      )}
    </>
  );
}