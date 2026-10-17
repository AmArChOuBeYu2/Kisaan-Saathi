'use client';

import React, { useRef, useState } from 'react';
import { Camera, UploadCloud, X, RefreshCw, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface CropImageUploaderProps {
  onImageSelected: (base64DataUrl: string | null) => void;
  imageDataUrl?: string | null;
}

export function CropImageUploader({ onImageSelected, imageDataUrl }: CropImageUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate mime type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError("Please select a valid image (JPEG, PNG, or WebP).");
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size exceeds 5MB. Please choose a smaller photo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      onImageSelected(result);
    };
    reader.onerror = () => {
      setError("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    onImageSelected(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        id="crop-photo-input"
      />

      {imageDataUrl ? (
        <div className="relative border border-emerald-300 rounded-xl overflow-hidden bg-white shadow-sm p-3">
          <div className="relative h-64 w-full bg-neutral-100 rounded-lg overflow-hidden flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageDataUrl}
              alt="Uploaded crop leaf inspection"
              className="object-contain w-full h-full"
            />
          </div>
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Replace Photo</span>
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          tabIndex={0}
          role="button"
          aria-label={t.scan.upload_cta}
          className="border-2 border-dashed border-emerald-300 hover:border-emerald-600 bg-emerald-50/50 hover:bg-emerald-50 rounded-xl p-8 text-center cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-emerald-600"
        >
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1 shadow-inner">
              <Camera className="w-7 h-7" />
            </div>
            <p className="text-base font-semibold text-emerald-950">
              {t.scan.upload_cta}
            </p>
            <p className="text-xs text-neutral-600 max-w-sm mt-0.5">
              {t.scan.upload_hint}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-800 text-white rounded-lg text-sm font-medium hover:bg-emerald-900 shadow-sm">
              <UploadCloud className="w-4 h-4" />
              <span>Choose Photo or Camera</span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div 
          role="alert" 
          className="mt-3 p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg text-sm flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
