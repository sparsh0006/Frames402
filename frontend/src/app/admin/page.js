'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Loader2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';

export default function AdminPage() {
  const router = useRouter();
  const [theme, setTheme] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!theme) return;

    setLoading(true);
    setStatus('Opening MetaMask...');

    try {
      // Create battle (triggers wallet 0.0001 ETH)
      const res = await api.createBattle(theme, 86400);
      
      setStatus('Success!');
      toast.success('Battle Created! ⚔️');
      
      const battleId = res.battleId || res.id;
      // Delay slightly for UX
      setTimeout(() => {
        router.push(`/battle/${battleId}`);
      }, 500);

    } catch (error) {
      console.error(error);
      const msg = error.message || 'Failed to create battle';
      
      // Specific help for common stuck state
      if (msg.includes('pending')) {
        toast.error('Check your MetaMask extension!', { duration: 5000 });
      } else {
        toast.error(msg);
      }
      
      setStatus('Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="card max-w-md w-full border-purple-500/30">
        <button 
          onClick={() => router.push('/')}
          className="text-slate-400 hover:text-white flex items-center gap-2 mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>

        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          🛡️ Admin: Create Battle
        </h1>
        
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Battle Theme
            </label>
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="e.g. Best Sunset"
              className="input-field w-full"
              autoFocus
            />
          </div>

          <div className="bg-slate-900/50 p-4 rounded-lg text-xs text-slate-400 border border-slate-700/50">
            <p className="flex justify-between mb-1"><span>Fee:</span> <span className="text-green-400">0.0001 ETH</span></p>
            <p className="flex justify-between"><span>Action:</span> <span className="text-slate-200">Send to Treasury</span></p>
          </div>

          {status && (
            <div className={`text-center text-sm font-medium animate-pulse ${status === 'Failed' ? 'text-red-400' : 'text-purple-300'}`}>
              {status}
            </div>
          )}

          <button
            type="submit"
            disabled={!theme || loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Check Wallet...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Pay & Create
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}