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

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }

    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a photo first');
      return;
    }

    setUploading(true);
    setProgress('Preparing upload...');

    try {
      // Step 1: Upload to backend (will trigger x402 payment)
      setProgress('Processing payment (0.01 USDC)...');
      
      const result = await api.submitPhoto(battleId, selectedFile);

      if (result.paymentRequired) {
        setProgress('Payment required - check wallet...');
        // In production, handle x402 payment here
        toast.error('Payment processing not yet implemented');
        return;
      }

      // Step 2: Upload successful
      setProgress('Uploading to IPFS...');
      
      // Step 3: AI analysis (happens automatically)
      setProgress('Claude is analyzing your photo...');
      
      // Wait a bit for effect
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProgress('Done! 🎉');
      
      toast.success('Photo submitted successfully!', {
        icon: '🎨',
        duration: 4000,
      });

      // Reset form
      setSelectedFile(null);
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Callback to parent
      if (onSuccess) {
        onSuccess(result);
      }

    } catch (error) {
      console.error('Upload error:', error);
      
      if (error.paymentRequired) {
        toast.error('Payment required: 0.01 USDC');
        setProgress('Waiting for payment...');
      } else {
        toast.error(error.details || 'Failed to upload photo');
        setProgress('');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreview(null);
    setProgress('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="card">
      <div className="mb-6">
        <h3 className="text-2xl font-bold mb-2">Submit Your Photo</h3>
        <p className="text-slate-400">
          Theme: <span className="text-purple-400 font-semibold">{battleTheme}</span>
        </p>
        <div className="flex items-center gap-2 mt-2 text-sm text-slate-400">
          <AlertCircle className="w-4 h-4" />
          <span>Entry fee: 0.01 USDC (includes AI analysis)</span>
        </div>
      </div>

      {/* Upload Area */}
      {!preview ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-600 rounded-xl p-12 text-center cursor-pointer hover:border-purple-500 transition-colors"
        >
          <Upload className="w-16 h-16 text-slate-500 mx-auto mb-4" />
          <p className="text-lg font-semibold mb-2">Click to upload photo</p>
          <p className="text-sm text-slate-400 mb-4">
            or drag and drop
          </p>
          <p className="text-xs text-slate-500">
            PNG, JPG, GIF up to 10MB
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Preview */}
          <div className="relative">
            <div className="relative w-full h-96 bg-slate-900 rounded-lg overflow-hidden">
              <Image
                src={preview}
                alt="Preview"
                fill
                className="object-contain"
              />
            </div>

            {/* Clear button */}
            <button
              onClick={handleClear}
              disabled={uploading}
              className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* File info */}
          <div className="bg-slate-900/50 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold">{selectedFile?.name}</p>
                <p className="text-sm text-slate-400">
                  {(selectedFile?.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Check className="w-6 h-6 text-green-400" />
            </div>
          </div>

          {/* Progress */}
          {progress && (
            <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-center gap-3">
                {uploading && <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />}
                <p className="text-purple-300">{progress}</p>
              </div>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                🎨 Submit Photo (0.01 USDC)
              </>
            )}
          </button>

          {/* Info */}
          <div className="bg-slate-900/50 rounded-lg p-4 text-sm text-slate-400 space-y-2">
            <p className="flex items-start gap-2">
              <span className="text-green-400">✓</span>
              Claude AI will analyze your photo instantly
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-400">✓</span>
              You'll receive a score (0-10) and commentary
            </p>
            <p className="flex items-start gap-2">
              <span className="text-green-400">✓</span>
              Other users can bet on your photo to win
            </p>
          </div>
        </div>
      )}
    </div>
  );
}