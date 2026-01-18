'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, Clock, DollarSign, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import BattleCard from '../components/BattleCard';
import api from '../lib/api';

export default function HomePage() {
  const router = useRouter();
  const [battles, setBattles] = useState([]);
  const [activeBattleId, setActiveBattleId] = useState(null);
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
      // Sort battles: Newest ID first
      const battleList = (data.battles || []).sort((a, b) => parseInt(b.id) - parseInt(a.id));
      setBattles(battleList);
      
      // Find the newest active battle
      const activeBattle = battleList.find(b => !b.resolved);
      if (activeBattle) {
        setActiveBattleId(activeBattle.id);
      }

      const activeCount = battleList.filter(b => !b.resolved).length;
      const totalPrizes = battleList.reduce((sum, b) => sum + parseFloat(b.totalPot || 0), 0);
      
      setStats({
        totalBattles: battleList.length,
        totalPrizes: totalPrizes.toFixed(2),
        activeBattles: activeCount
      });
    } catch (error) {
      console.error('Failed to load battles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnterBattle = () => {
    if (activeBattleId) {
      router.push(`/battle/${activeBattleId}`);
    } else {
      toast.error('No active battles found right now!');
    }
  };

  const handleHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <div className="text-center space-y-6 py-12">
        <h1 className="text-6xl font-bold"><span className="gradient-text">Frame Wars</span></h1>
        <p className="text-2xl text-slate-300">Social Photo Battles with AI Judging</p>
        <div className="flex justify-center gap-4 pt-4">
          <button onClick={handleEnterBattle} className="btn-primary">
            🎨 Enter Today's Battle
          </button>
          <button onClick={handleHowItWorks} className="btn-secondary">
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

      {/* Battles List */}
      <div>
        <h2 className="text-3xl font-bold mb-6">Active Battles</h2>
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          </div>
        ) : battles.length === 0 ? (
          <div className="card text-center py-12"><p>No active battles</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {battles.map((battle) => <BattleCard key={battle.id} battle={battle} />)}
          </div>
        )}
      </div>

      {/* How It Works */}
      <div id="how-it-works" className="card p-12">
        <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          {[
            {icon: "1️⃣", title: "Upload Photo", desc: "Pay 0.01 USDC entry fee."},
            {icon: "2️⃣", title: "AI Analysis", desc: "Claude rates your photo."},
            {icon: "3️⃣", title: "Place Bets", desc: "Bet on the potential winner."},
            {icon: "4️⃣", title: "Win Prizes", desc: "Winners take 95% of pot."}
          ].map((step, i) => (
            <div key={i}>
              <div className="text-3xl bg-purple-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">{step.icon}</div>
              <h4 className="font-bold mb-2">{step.title}</h4>
              <p className="text-sm text-slate-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}