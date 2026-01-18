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
  const [activeTab, setActiveTab] = useState('photos'); 

  // Load data on mount and refresh interval
  useEffect(() => {
    if (battleId) {
      loadData();
      const interval = setInterval(loadData, 5000); // 5s refresh
      return () => clearInterval(interval);
    }
  }, [battleId]);

  const loadData = async () => {
    try {
      const data = await api.getBattle(battleId);
      setBattle(data.battle);
      // ✅ Use photos from backend
      setPhotos(data.battle.photos || []);
    } catch (error) {
      console.error('Failed to load battle:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBet = async (photoId, amount) => {
    try {
      toast.loading('Processing bet...', { id: 'bet' });
      await api.placeBet(photoId, amount);
      toast.success('Bet placed successfully!', { id: 'bet', icon: '💰' });
      loadData(); // Refresh immediately
    } catch (error) {
      console.error('Bet error:', error);
      toast.error('Failed to place bet', { id: 'bet' });
    }
  };

  const handlePhotoSubmit = async (result) => {
    toast.success("Photo added!");
    await loadData();
    setActiveTab('photos');
  };

  if (loading && !battle) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mb-4"></div>
      </div>
    );
  }

  if (!battle) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-center">
        <div>
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Battle Not Found</h2>
          <button onClick={() => router.push('/')} className="btn-primary mt-4">Back to Home</button>
        </div>
      </div>
    );
  }

  // Time logic
  const endTime = new Date(parseInt(battle.endTime) * 1000);
  const now = new Date();
  const timeLeft = endTime - now;
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
  const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const isActive = !battle.resolved && timeLeft > 0;

  return (
    <div className="space-y-8">
      <button onClick={() => router.push('/')} className="flex items-center gap-2 text-slate-400 hover:text-purple-400 transition">
        <ArrowLeft className="w-5 h-5" /> Back to Battles
      </button>

      <div className="card">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-4xl font-bold gradient-text">{battle.theme}</h1>
              {isActive ? <span className="badge badge-success">⚡ Active</span> : <span className="badge badge-warning">⏱️ Ended</span>}
            </div>
            <p className="text-slate-400">Battle #{battleId}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full md:w-auto">
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <DollarSign className="w-6 h-6 text-green-400 mx-auto mb-1" />
              <div className="text-2xl font-bold text-green-400">${parseFloat(battle.totalPot || 0).toFixed(3)}</div>
              <div className="text-xs text-slate-400">Prize Pool</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
              <div className="text-2xl font-bold text-yellow-400">{photos.length}</div>
              <div className="text-xs text-slate-400">Entries</div>
            </div>
            {isActive && (
              <div className="bg-slate-900/50 rounded-lg p-4 text-center col-span-2 md:col-span-1">
                <Clock className="w-6 h-6 text-purple-400 mx-auto mb-1" />
                <div className="text-2xl font-bold text-purple-400">{hoursLeft}h {minutesLeft}m</div>
                <div className="text-xs text-slate-400">Time Left</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isActive && (
        <div className="flex gap-4 border-b border-slate-700">
          <button
            onClick={() => setActiveTab('photos')}
            className={`pb-4 px-2 font-semibold transition border-b-2 ${activeTab === 'photos' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400'}`}
          >
            🖼️ View Photos ({photos.length})
          </button>
          <button
            onClick={() => setActiveTab('submit')}
            className={`pb-4 px-2 font-semibold transition border-b-2 ${activeTab === 'submit' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400'}`}
          >
            📸 Submit Photo
          </button>
        </div>
      )}

      {activeTab === 'photos' ? (
        photos.length > 0 ? (
          <PhotoGrid photos={photos} battleTheme={battle.theme} onBet={handleBet} />
        ) : (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">📸</div>
            <h3 className="text-2xl font-bold mb-2">No Photos Yet</h3>
            <p className="text-slate-400 mb-6">Be the first to submit a photo!</p>
            {isActive && <button onClick={() => setActiveTab('submit')} className="btn-primary">Submit First Photo</button>}
          </div>
        )
      ) : (
        <UploadPhoto battleId={battleId} battleTheme={battle.theme} onSuccess={handlePhotoSubmit} />
      )}
    </div>
  );
}