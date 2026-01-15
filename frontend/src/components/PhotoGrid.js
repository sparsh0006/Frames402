'use client';

import { useState } from 'react';
import PhotoCard from './PhotoCard';
import { TrendingUp, Star, DollarSign } from 'lucide-react';

export default function PhotoGrid({ photos, battleTheme, onBet }) {
  const [sortBy, setSortBy] = useState('bets'); // 'bets', 'ai', 'recent'
  const [filter, setFilter] = useState('all'); // 'all', 'epic', 'based', 'mid'

  // Sort photos
  const sortedPhotos = [...photos].sort((a, b) => {
    switch (sortBy) {
      case 'bets':
        return parseFloat(b.totalBets || 0) - parseFloat(a.totalBets || 0);
      case 'ai':
        return (b.aiScore || 0) - (a.aiScore || 0);
      case 'recent':
        return (b.timestamp || 0) - (a.timestamp || 0);
      default:
        return 0;
    }
  });

  // Filter photos
  const filteredPhotos = sortedPhotos.filter(photo => {
    if (filter === 'all') return true;
    return photo.aiCategory === filter;
  });

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">
            {photos.length} Photo{photos.length !== 1 ? 's' : ''} Submitted
          </h2>
          <p className="text-slate-400 text-sm">Theme: {battleTheme}</p>
        </div>

        <div className="flex gap-3">
          {/* Sort Options */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field text-sm py-2"
          >
            <option value="bets">💰 Most Bets</option>
            <option value="ai">🤖 AI Score</option>
            <option value="recent">🕐 Recent</option>
          </select>

          {/* Category Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-field text-sm py-2"
          >
            <option value="all">All Categories</option>
            <option value="epic">🔥 Epic</option>
            <option value="based">😎 Based</option>
            <option value="mid">👌 Mid</option>
            <option value="cringe">😬 Cringe</option>
          </select>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
          <div className="flex items-center gap-2 text-purple-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs">Highest Bets</span>
          </div>
          <div className="text-xl font-bold">
            ${Math.max(...photos.map(p => parseFloat(p.totalBets || 0))).toFixed(3)}
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
          <div className="flex items-center gap-2 text-pink-400 mb-1">
            <Star className="w-4 h-4" />
            <span className="text-xs">Top AI Score</span>
          </div>
          <div className="text-xl font-bold">
            {Math.max(...photos.map(p => p.aiScore || 0)).toFixed(1)}/10
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
          <div className="flex items-center gap-2 text-green-400 mb-1">
            <DollarSign className="w-4 h-4" />
            <span className="text-xs">Total Pot</span>
          </div>
          <div className="text-xl font-bold">
            ${photos.reduce((sum, p) => sum + parseFloat(p.totalBets || 0), 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Photos Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-400 text-lg">No photos match your filters</p>
          <button
            onClick={() => setFilter('all')}
            className="btn-secondary mt-4"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPhotos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              rank={index + 1}
              onBet={onBet}
            />
          ))}
        </div>
      )}
    </div>
  );
}