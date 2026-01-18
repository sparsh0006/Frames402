'use client';

import { useState, useRef } from 'react';
import { Upload, X, Loader2, Check, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import api from '../lib/api';

export default function UploadPhoto({ battleId, battleTheme, onSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Images only');
    if (file.size > 10 * 1024 * 1024) return toast.error('Max 10MB');

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return toast.error('Select a photo');

    setUploading(true);
    setProgress('Confirm 0.0001 ETH in Wallet...');

    try {
      const result = await api.submitPhoto(battleId, selectedFile);

      setProgress('AI Analyzing...');
      await new Promise(r => setTimeout(r, 1000));
      
      setProgress('Success!');
      toast.success('Photo uploaded!');
      
      setSelectedFile(null);
      setPreview(null);
      if (onSuccess) onSuccess(result);

    } catch (error) {
      console.error(error);
      const msg = error.message || 'Upload failed';
      toast.error(msg);
      
      if (msg.includes('rejected')) {
        setProgress('Transaction Rejected');
      } else {
        setProgress('Error occurred');
      }
    } finally {
      // ✅ FIX: Ensure this always runs to unfreeze the button
      setUploading(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreview(null);
    setProgress('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="card">
      <div className="mb-6">
        <h3 className="text-2xl font-bold mb-2">Submit Your Photo</h3>
        <p className="text-slate-400">Theme: <span className="text-purple-400 font-semibold">{battleTheme}</span></p>
        <div className="flex items-center gap-2 mt-2 text-sm text-slate-400">
          <AlertCircle className="w-4 h-4" />
          <span>Fee: 0.0001 ETH (Sent to Treasury)</span>
        </div>
      </div>

      {!preview ? (
        <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-slate-600 rounded-xl p-12 text-center cursor-pointer hover:border-purple-500 transition-colors">
          <Upload className="w-16 h-16 text-slate-500 mx-auto mb-4" />
          <p className="text-lg font-semibold mb-2">Click to upload photo</p>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <div className="relative w-full h-96 bg-slate-900 rounded-lg overflow-hidden">
              <Image src={preview} alt="Preview" fill className="object-contain" />
            </div>
            <button onClick={handleClear} disabled={uploading} className="absolute top-4 right-4 bg-red-500 p-2 rounded-lg"><X className="w-5 h-5" /></button>
          </div>

          {progress && (
            <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4 flex items-center gap-3">
              {uploading && <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />}
              <p className="text-purple-300">{progress}</p>
            </div>
          )}

          <button onClick={handleUpload} disabled={uploading} className="w-full btn-primary disabled:opacity-50 flex items-center justify-center gap-2">
            {uploading ? <Loader2 className="animate-spin" /> : '🎨 Pay & Submit'}
          </button>
        </div>
      )}
    </div>
  );
}