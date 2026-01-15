'use client';

import { useState, useEffect } from 'react';
import { Trophy, Clock, DollarSign, TrendingUp } from 'lucide-react';
import BattleCard from '../components/BattleCard';
import api from '../lib/api';

export default function HomePage() {
  const [battles, setBattles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBattles: 0,
    totalPrizes: 0,
    activeBattles: 0
  });

  useEffect(() => {
    loadBattles();
  }, []);

  const loadBattles = async () => {
    try {
      const data = await api.getBattles();
      setBattles(data.battles || []);
      
      // Calculate stats
      const active = data.battles.filter(b => !b.resolved).length;
      const totalPrizes = data.battles.reduce((sum, b) => sum + parseFloat(b.totalPot || 0), 0);
      
      setStats({
        totalBattles: data.battles.length,
        totalPrizes: totalPrizes.toFixed(2),
        activeBattles: active
      });
    } catch (error) {
      console.error('Failed to load battles:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-12">
        <h1 className="text-6xl font-bold">
          <span className="gradient-text">Frame Wars</span>
        </h1>
        <p className="text-2xl text-slate-300">
          Social Photo Battles with AI Judging
        </p>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Submit photos, bet on winners, and let Claude AI co-judge. 
          Winner takes 95% of the pot. Built on Arbitrum with x402 micropayments.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <button className="btn-primary">
            🎨 Enter Today's Battle
          </button>
          <button className="btn-secondary">
            📖 How It Works
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card text-center">
          <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <div className="text-3xl font-bold gradient-text">{stats.totalBattles}</div>
          <div className="text-sm text-slate-400">Total Battles</div>
        </div>
        
        <div className="card text-center">
          <Clock className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <div className="text-3xl font-bold text-green-400">{stats.activeBattles}</div>
          <div className="text-sm text-slate-400">Active Now</div>
        </div>
        
        <div className="card text-center">
          <DollarSign className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <div className="text-3xl font-bold text-purple-400">${stats.totalPrizes}</div>
          <div className="text-sm text-slate-400">Total Prizes</div>
        </div>
        
        <div className="card text-center">
          <TrendingUp className="w-8 h-8 text-pink-400 mx-auto mb-2" />
          <div className="text-3xl font-bold text-pink-400">95%</div>
          <div className="text-sm text-slate-400">Goes to Winners</div>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="text-4xl mb-3">⚡</div>
          <h3 className="text-xl font-bold mb-2">Lightning Fast</h3>
          <p className="text-slate-400">
            x402 micropayments settle in ~2 seconds. No waiting, no gas headaches.
          </p>
        </div>
        
        <div className="card">
          <div className="text-4xl mb-3">🤖</div>
          <h3 className="text-xl font-bold mb-2">AI Co-Judging</h3>
          <p className="text-slate-400">
            Claude analyzes every photo and provides entertaining commentary + ratings.
          </p>
        </div>
        
        <div className="card">
          <div className="text-4xl mb-3">🏆</div>
          <h3 className="text-xl font-bold mb-2">Winner Takes All</h3>
          <p className="text-slate-400">
            Highest total bets wins. Simple, transparent, provably fair on-chain.
          </p>
        </div>
      </div>

      {/* Battles List */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Active Battles</h2>
          <button className="btn-secondary text-sm">
            View All →
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            <p className="text-slate-400 mt-4">Loading battles...</p>
          </div>
        ) : battles.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-slate-400 text-lg">No active battles yet</p>
            <p className="text-slate-500 mt-2">Check back soon for new challenges!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {battles.map((battle) => (
              <BattleCard key={battle.id} battle={battle} />
            ))}
          </div>
        )}
      </div>

      {/* How It Works */}
      <div className="card p-12">
        <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">1️⃣</span>
            </div>
            <h4 className="font-bold mb-2">Upload Photo</h4>
            <p className="text-sm text-slate-400">
              Pay 0.01 USDC to enter. Claude analyzes it instantly.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">2️⃣</span>
            </div>
            <h4 className="font-bold mb-2">Browse & Bet</h4>
            <p className="text-sm text-slate-400">
              See all entries with AI scores. Bet on your favorite.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">3️⃣</span>
            </div>
            <h4 className="font-bold mb-2">Battle Ends</h4>
            <p className="text-sm text-slate-400">
              After 24h, photo with most bets wins automatically.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">4️⃣</span>
            </div>
            <h4 className="font-bold mb-2">Claim Winnings</h4>
            <p className="text-sm text-slate-400">
              Winners split 95% of pot based on bet amounts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}