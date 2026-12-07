'use client';

import React, { useState } from 'react';
import { 
  ScanLine, 
  AlertCircle, 
  CheckCircle2, 
  ShieldAlert, 
  RefreshCw, 
  Sparkles
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { CropImageUploader } from '@/components/CropImageUploader';
import { CROPS_CATALOG } from '@/lib/constants/crops';
import { CropScanResult } from '@/types';
import { saveUserHistoryItem } from '@/lib/history';

export default function CropScanPage() {
  const { t, language } = useLanguage();
  const { profile } = useAuth();

  const [selectedCrop, setSelectedCrop] = useState<string>(profile?.crops?.[0]?.name || 'Wheat');
  const [symptoms, setSymptoms] = useState('');
  const [daysAgo, setDaysAgo] = useState<number>(3);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<CropScanResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedCrop) {
      setError("Please select a crop.");
      return;
    }

    if (!symptoms.trim() || symptoms.trim().length < 5) {
      setError("Please provide a brief description of visible symptoms (at least 5 characters).");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_name: selectedCrop,
          symptoms: symptoms.trim(),
          symptoms_started_days_ago: Number(daysAgo),
          image_data_url: imageDataUrl || undefined,
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed to analyze crop");
      }

      const result: CropScanResult = await response.json();
      setScanResult(result);

      // Save to user history
      try {
        const historyItem = {
          id: `scan-${Date.now()}`,
          type: 'crop_scan' as const,
          title: `${result.crop_name} - ${result.suspected_issue}`,
          summary: result.preliminary_assessment,
          data: result,
          created_at: new Date().toISOString()
        };
        await saveUserHistoryItem(historyItem);
      } catch {}
    } catch (err: any) {
      console.error("Scan error:", err);
      setError(err.message || "An error occurred during crop scan.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setScanResult(null);
    setSymptoms('');
    setImageDataUrl(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="border-b border-[#E2E6DF] dark:border-[#2C3D30] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2.5">
          <ScanLine className="w-7 h-7 text-[#1E4D2B] dark:text-[#7AD692]" />
          <span>{t.scan.title}</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5E665D] dark:text-[#AFC0B0]">
          {t.scan.subtitle}
        </p>
      </div>

      {!scanResult ? (
        /* Form view */
        <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] rounded-2xl p-4 sm:p-7 shadow-xs">
          
          {/* Image Uploader */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
              {language === 'hi' ? '१. पौधे या पत्ती की फोटो लें' : '1. Crop Photo or Leaf Capture'}
            </label>
            <CropImageUploader
              onImageSelected={(dataUrl) => setImageDataUrl(dataUrl)}
              imageDataUrl={imageDataUrl}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Crop Selector */}
            <div className="space-y-1.5">
              <label htmlFor="crop-select" className="block text-xs font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
                {t.scan.crop_label} <span className="text-red-500">*</span>
              </label>
              <select
                id="crop-select"
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-2 focus:ring-[#1E4D2B]/20 focus:outline-none min-h-[44px]"
              >
                {CROPS_CATALOG.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            {/* Days ago */}
            <div className="space-y-1.5">
              <label htmlFor="days-ago" className="block text-xs font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
                {t.scan.days_ago_label}
              </label>
              <input
                type="number"
                id="days-ago"
                min={0}
                max={90}
                value={daysAgo}
                onChange={(e) => setDaysAgo(parseInt(e.target.value, 10) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-2 focus:ring-[#1E4D2B]/20 focus:outline-none min-h-[44px]"
              />
            </div>
          </div>

          {/* Symptom Description */}
          <div className="space-y-1.5">
            <label htmlFor="symptoms-input" className="block text-xs font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
              {t.scan.symptoms_label} <span className="text-red-500">*</span>
            </label>
            <textarea
              id="symptoms-input"
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={t.scan.symptoms_placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-2 focus:ring-[#1E4D2B]/20 focus:outline-none placeholder:text-[#9CA3AF] dark:placeholder:text-[#849686] min-h-[44px]"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div role="alert" className="p-3 bg-red-50 dark:bg-red-950/45 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800/50 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163A20] dark:hover:bg-[#2C7841] active:bg-[#122E1A] text-white font-medium text-sm shadow-xs transition-colors disabled:opacity-50 min-h-[48px]"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{t.scan.analyzing}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-emerald-200" />
                <span>{t.scan.submit_scan}</span>
              </>
            )}
          </button>
        </form>
      ) : (
        /* Scan Result Assessment View */
        <div className="bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] rounded-2xl p-4 sm:p-8 space-y-6 shadow-xs">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E2E6DF] dark:border-[#2C3D30] pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1E4D2B] dark:text-[#7AD692] bg-[#EDF4E9] dark:bg-[#1E3325] border border-[#4A7C59]/30 dark:border-[#2C3D30] px-3 py-1 rounded-full">
                {scanResult.crop_name} • {scanResult.category.toUpperCase()}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1C221D] dark:text-[#EFF5EE] mt-2">
                {scanResult.suspected_issue}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#5E665D] dark:text-[#AFC0B0]">Confidence:</span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#E2E6DF] dark:border-[#2C3D30] text-[#1C221D] dark:text-[#EFF5EE]">
                {Math.round(scanResult.confidence_score * 100)}% Indicative
              </span>
            </div>
          </div>

          {/* Expert Guidance Alert */}
          <div className="bg-amber-50 dark:bg-amber-950/45 border border-amber-200 dark:border-amber-700/50 rounded-xl p-3.5 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-100 leading-relaxed font-medium">
              {t.scan.expert_notice}
            </p>
          </div>

          {/* Preliminary assessment description */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[#5E665D] dark:text-[#AFC0B0] uppercase tracking-wider">
              {language === 'hi' ? 'प्रारंभिक मूल्यांकन' : 'Preliminary Diagnostic Findings'}
            </h3>
            <p className="text-sm text-[#1C221D] dark:text-[#EFF5EE] leading-relaxed bg-[#F7F8F5] dark:bg-[#1E2A22] p-4 rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30]">
              {scanResult.preliminary_assessment}
            </p>
          </div>

          {/* Physical verification checks */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#5E665D] dark:text-[#AFC0B0] uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#1E4D2B] dark:text-[#7AD692]" />
              <span>{language === 'hi' ? 'खेत में स्वयं जांच करें (शारीरिक परीक्षण)' : 'Physical Verification Checks to Perform'}</span>
            </h3>
            <div className="bg-[#EDF4E9] dark:bg-[#1E3325] p-4 rounded-xl border border-[#4A7C59]/20 dark:border-[#2C3D30] space-y-2">
              {scanResult.physical_checks.map((chk, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#1C221D] dark:text-[#EFF5EE]">
                  <span className="font-bold text-[#1E4D2B] dark:text-[#7AD692] shrink-0">•</span>
                  <span>{chk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Safe immediate actions */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#5E665D] dark:text-[#AFC0B0] uppercase tracking-wider">
              {language === 'hi' ? 'सुरक्षित प्राथमिक उपचार (अहानिकर कदम)' : 'Safe Immediate Remedial Actions'}
            </h3>
            <div className="space-y-2">
              {scanResult.safe_immediate_actions.map((act, idx) => (
                <div key={idx} className="p-3 bg-[#F7F8F5] dark:bg-[#1E2A22] rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30] text-xs sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#1E4D2B] dark:bg-[#236335] text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{act}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Long-term prevention */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#5E665D] dark:text-[#AFC0B0] uppercase tracking-wider">
              {language === 'hi' ? 'भविष्य में रोग रोकथाम के उपाय' : 'Cultural & Long-Term Prevention Measures'}
            </h3>
            <ul className="list-disc pl-5 text-xs sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] space-y-1">
              {scanResult.preventive_measures.map((prev, idx) => (
                <li key={idx}>{prev}</li>
              ))}
            </ul>
          </div>

          {/* Actions: Scan another, Back to history */}
          <div className="pt-4 border-t border-[#E2E6DF] dark:border-[#2C3D30] flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163A20] dark:hover:bg-[#2C7841] active:bg-[#122E1A] text-white font-medium text-sm transition-colors shadow-xs min-h-[44px]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{language === 'hi' ? 'दूसरी फसल की जांच करें' : 'Scan Another Leaf / Problem'}</span>
            </button>

            <span className="text-xs text-[#5E665D] dark:text-[#AFC0B0]">
              Saved automatically to <a href="/history" className="text-[#1E4D2B] dark:text-[#7AD692] underline font-medium">My Records</a>
            </span>
          </div>
        </div>
      )}

    </div>
  );
}
