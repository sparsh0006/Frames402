'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Clock, DollarSign, Trophy, ArrowLeft, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import PhotoGrid from '../../../components/PhotoGrid';
import UploadPhoto from '../../../components/UploadPhoto';
import api from '../../../lib/api';

export default function BattlePage() {
  const params = useParams();
  const router = useRouter();
  const battleId = params.id;

  const [battle, setBattle] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('photos'); // 'photos' or 'submit'

  useEffect(() => {
    if (battleId) {
      loadBattle();
      loadPhotos();
      
      // Refresh every 10 seconds
      const interval = setInterval(() => {
        loadBattle();
        loadPhotos();
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [battleId]);

  const loadBattle = async () => {
    try {
      const data = await api.getBattle(battleId);
      setBattle(data.battle);
    } catch (error) {
      console.error('Failed to load battle:', error);
      toast.error('Failed to load battle details');
    }
  };

  const loadPhotos = async () => {
    try {
      // In production, you'd have an endpoint to get photos for a battle
      // For now, we'll mock it
      setPhotos([
        {
          id: '1',
          battleId: battleId,
          submitter: '0x1234...5678',
          ipfsUrl: 'https://via.placeholder.com/400',
          totalBets: '0.123',
          aiScore: 8.5,
          aiCommentary: 'This hits different! Great composition and lighting.',
          aiVibeCheck: '🔥 Legendary',
          aiCategory: 'epic'
        },
        {
          id: '2',
          battleId: battleId,
          submitter: '0xabcd...efgh',
          ipfsUrl: 'https://via.placeholder.com/400',
          totalBets: '0.089',
          aiScore: 7.2,
          aiCommentary: 'Solid entry with good execution.',
          aiVibeCheck: '😎 Based',
          aiCategory: 'based'
        },
        {
          id: '3',
          battleId: battleId,
          submitter: '0x9876...4321',
          ipfsUrl: 'https://via.placeholder.com/400',
          totalBets: '0.045',
          aiScore: 5.8,
          aiCommentary: 'Interesting concept but needs work.',
          aiVibeCheck: '👌 Mid',
          aiCategory: 'mid'
        }
      ]);
    } catch (error) {
      console.error('Failed to load photos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBet = async (photoId, amount) => {
    try {
      toast.loading('Processing bet...', { id: 'bet' });
      
      const result = await api.placeBet(photoId, amount);
      
      toast.success('Bet placed successfully!', { id: 'bet', icon: '💰' });
      
      // Refresh data
      await loadPhotos();
      await loadBattle();
      
    } catch (error) {
      console.error('Bet error:', error);
      toast.error(error.details || 'Failed to place bet', { id: 'bet' });
    }
  };

  const handlePhotoSubmit = async (result) => {
    // Refresh photos after submission
    await loadPhotos();
    await loadBattle();
    
    // Switch to photos tab
    setActiveTab('photos');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mb-4"></div>
          <p className="text-slate-400">Loading battle...</p>
        </div>
      </div>
    );
  }

  if (!battle) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Battle Not Found</h2>
          <p className="text-slate-400 mb-6">This battle doesn't exist or has been removed.</p>
          <button onClick={() => router.push('/')} className="btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const endTime = new Date(parseInt(battle.endTime) * 1000);
  const now = new Date();
  const timeLeft = endTime - now;
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
  const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const isActive = !battle.resolved && timeLeft > 0;

  return (
    <div className="space-y-8">
      {/* Back Button */}
      <button
        onClick={() => router.push('/')}
        className="flex items-center gap-2 text-slate-400 hover:text-purple-400 transition"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Battles
      </button>

      {/* Battle Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-4xl font-bold gradient-text">
                {battle.theme}
              </h1>
              {isActive ? (
                <span className="badge badge-success">⚡ Active</span>
              ) : battle.resolved ? (
                <span className="badge badge-info">✅ Resolved</span>
              ) : (
                <span className="badge badge-warning">⏱️ Ended</span>
              )}
            </div>
            <p className="text-slate-400">Battle #{battleId}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full md:w-auto">
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <DollarSign className="w-6 h-6 text-green-400 mx-auto mb-1" />
              <div className="text-2xl font-bold text-green-400">
                ${parseFloat(battle.totalPot || 0).toFixed(2)}
              </div>
              <div className="text-xs text-slate-400">Prize Pool</div>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
              <div className="text-2xl font-bold text-yellow-400">
                {photos.length}
              </div>
              <div className="text-xs text-slate-400">Entries</div>
            </div>

            {isActive && (
              <div className="bg-slate-900/50 rounded-lg p-4 text-center col-span-2 md:col-span-1">
                <Clock className="w-6 h-6 text-purple-400 mx-auto mb-1" />
                <div className="text-2xl font-bold text-purple-400">
                  {hoursLeft}h {minutesLeft}m
                </div>
                <div className="text-xs text-slate-400">Time Left</div>
              </div>
            )}

            {battle.resolved && battle.winningPhotoId !== '0' && (
              <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-4 text-center col-span-2 md:col-span-1">
                <Trophy className="w-6 h-6 text-green-400 mx-auto mb-1" />
                <div className="text-xl font-bold text-green-400">
                  #{battle.winningPhotoId}
                </div>
                <div className="text-xs text-green-300">Winner</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      {isActive && (
        <div className="flex gap-4 border-b border-slate-700">
          <button
            onClick={() => setActiveTab('photos')}
            className={`pb-4 px-2 font-semibold transition border-b-2 ${
              activeTab === 'photos'
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            🖼️ View Photos ({photos.length})
          </button>
          <button
            onClick={() => setActiveTab('submit')}
            className={`pb-4 px-2 font-semibold transition border-b-2 ${
              activeTab === 'submit'
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            📸 Submit Photo
          </button>
        </div>
      )}

      {/* Content */}
      {activeTab === 'photos' ? (
        photos.length > 0 ? (
          <PhotoGrid
            photos={photos}
            battleTheme={battle.theme}
            onBet={handleBet}
          />
        ) : (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">📸</div>
            <h3 className="text-2xl font-bold mb-2">No Photos Yet</h3>
            <p className="text-slate-400 mb-6">
              Be the first to submit a photo for this battle!
            </p>
            {isActive && (
              <button
                onClick={() => setActiveTab('submit')}
                className="btn-primary"
              >
                Submit First Photo
              </button>
            )}
          </div>
        )
      ) : (
        <UploadPhoto
          battleId={battleId}
          battleTheme={battle.theme}
          onSuccess={handlePhotoSubmit}
        />
      )}

      {/* Battle Info */}
      <div className="card">
        <h3 className="text-xl font-bold mb-4">Battle Rules</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-300">
          <div className="space-y-3">
            <p className="flex items-start gap-2">
              <span className="text-green-400 mt-1">✓</span>
              Entry fee: 0.01 USDC (includes AI analysis)
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-400 mt-1">✓</span>
              Claude AI rates each photo 0-10 instantly
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-400 mt-1">✓</span>
              Anyone can bet on any photo (min 0.001 USDC)
            </p>
          </div>
          <div className="space-y-3">
            <p className="flex items-start gap-2">
              <span className="text-green-400 mt-1">✓</span>
              Photo with most total bets wins
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-400 mt-1">✓</span>
              Winners split 95% of pot proportionally
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-400 mt-1">✓</span>
              Battle resolves automatically after 24h
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}