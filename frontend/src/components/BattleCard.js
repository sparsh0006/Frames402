'use client';

import { Clock, DollarSign, Image as ImageIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function BattleCard({ battle }) {
  const router = useRouter();
  
  const endTime = new Date(parseInt(battle.endTime) * 1000);
  const now = new Date();
  const timeLeft = endTime - now;
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
  const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  
  const isActive = !battle.resolved && timeLeft > 0;

  const handleClick = () => {
    router.push(`/battle/${battle.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="card card-hover cursor-pointer group relative overflow-hidden"
    >
      {/* Status Badge */}
      <div className="absolute top-4 right-4">
        {isActive ? (
          <span className="badge badge-success">
            ⚡ Active
          </span>
        ) : battle.resolved ? (
          <span className="badge badge-info">
            ✅ Resolved
          </span>
        ) : (
          <span className="badge badge-warning">
            ⏱️ Ended
          </span>
        )}
      </div>

      {/* Theme */}
      <div className="mb-4">
        <div className="text-sm text-slate-400 mb-1">Battle Theme</div>
        <h3 className="text-2xl font-bold group-hover:text-purple-400 transition">
          {battle.theme}
        </h3>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-purple-400 mb-1">
            <DollarSign className="w-4 h-4" />
            <span className="text-xs">Prize Pool</span>
          </div>
          <div className="text-xl font-bold">
            ${parseFloat(battle.totalPot || 0).toFixed(2)}
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-pink-400 mb-1">
            <ImageIcon className="w-4 h-4" />
            <span className="text-xs">Entries</span>
          </div>
          <div className="text-xl font-bold">
            {battle.photoCount || 0}
          </div>
        </div>
      </div>

      {/* Time Left */}
      {isActive && (
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg p-3 border border-purple-500/30">
          <div className="flex items-center gap-2 text-purple-300 mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-xs font-semibold">Time Remaining</span>
          </div>
          <div className="text-lg font-bold">
            {hoursLeft}h {minutesLeft}m
          </div>
        </div>
      )}

      {/* Winner Display (if resolved) */}
      {battle.resolved && battle.winningPhotoId !== '0' && (
        <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg p-3 border border-green-500/30">
          <div className="text-xs text-green-300 mb-1">Winner</div>
          <div className="text-lg font-bold text-green-400">
            Photo #{battle.winningPhotoId}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="mt-4">
        <button className="w-full btn-primary group-hover:bg-purple-500 transition">
          {isActive ? '🎨 Enter Battle →' : '👀 View Results →'}
        </button>
      </div>
    </div>
  );
}