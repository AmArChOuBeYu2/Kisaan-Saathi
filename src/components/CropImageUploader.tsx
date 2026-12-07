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
        <div className="relative border border-[#E2E6DF] dark:border-[#2C3D30] rounded-2xl overflow-hidden bg-white dark:bg-[#17201A] shadow-xs p-3">
          <div className="relative h-56 sm:h-64 w-full bg-[#F7F8F5] dark:bg-[#1E2A22] rounded-xl overflow-hidden flex items-center justify-center border border-[#E2E6DF] dark:border-[#2C3D30]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageDataUrl}
              alt="Uploaded crop leaf inspection"
              className="object-contain w-full h-full"
            />
          </div>
          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E2E6DF] dark:border-[#2C3D30] gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C221D] dark:text-[#EFF5EE] bg-white dark:bg-[#1E2A22] hover:bg-neutral-50 dark:hover:bg-[#263C2C] rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30] transition-colors min-h-[44px]"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
              <span>Replace Photo</span>
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-950/70 rounded-xl border border-red-200 dark:border-red-800/50 transition-colors min-h-[44px]"
            >
              <X className="w-3.5 h-3.5" />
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
          className="border-2 border-dashed border-[#E2E6DF] dark:border-[#2C3D30] hover:border-[#1E4D2B] dark:hover:border-[#7AD692] bg-[#F7F8F5] dark:bg-[#1E2A22] hover:bg-white dark:hover:bg-[#17201A] rounded-2xl p-5 sm:p-8 text-center cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692]"
        >
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="w-12 h-12 rounded-full bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] flex items-center justify-center mb-1">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-[#1C221D] dark:text-[#EFF5EE]">
              {t.scan.upload_cta}
            </p>
            <p className="text-xs text-[#5E665D] dark:text-[#AFC0B0] max-w-sm mt-0.5">
              {t.scan.upload_hint}
            </p>
            <div className="mt-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163A20] dark:hover:bg-[#2C7841] text-white rounded-xl text-xs sm:text-sm font-medium shadow-xs transition-colors min-h-[44px]">
              <UploadCloud className="w-4 h-4" />
              <span>Choose Photo or Camera</span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div 
          role="alert" 
          className="mt-3 p-3 bg-red-50 dark:bg-red-950/45 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800/50 rounded-xl text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
