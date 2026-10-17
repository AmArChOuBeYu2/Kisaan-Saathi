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

      // Save to user history in localStorage
      try {
        const historyItem = {
          id: `scan-${Date.now()}`,
          type: 'crop_scan',
          title: `${result.crop_name} - ${result.suspected_issue}`,
          summary: result.preliminary_assessment,
          data: result,
          created_at: new Date().toISOString()
        };
        const currentHist = JSON.parse(localStorage.getItem('kisan_user_history') || '[]');
        localStorage.setItem('kisan_user_history', JSON.stringify([historyItem, ...currentHist]));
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
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
          <ScanLine className="w-8 h-8 text-emerald-800" />
          <span>{t.scan.title}</span>
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {t.scan.subtitle}
        </p>
      </div>

      {!scanResult ? (
        /* Form view */
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Image Uploader */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-neutral-900">
              {language === 'hi' ? '१. पौधे या पत्ती की फोटो लें' : '1. Crop Photo or Leaf Capture'}
            </label>
            <CropImageUploader
              onImageSelected={(dataUrl) => setImageDataUrl(dataUrl)}
              imageDataUrl={imageDataUrl}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Crop Selector */}
            <div className="space-y-2">
              <label htmlFor="crop-select" className="block text-sm font-bold text-neutral-900">
                {t.scan.crop_label} <span className="text-red-600">*</span>
              </label>
              <select
                id="crop-select"
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              >
                {CROPS_CATALOG.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            {/* Days ago */}
            <div className="space-y-2">
              <label htmlFor="days-ago" className="block text-sm font-bold text-neutral-900">
                {t.scan.days_ago_label}
              </label>
              <input
                type="number"
                id="days-ago"
                min={0}
                max={90}
                value={daysAgo}
                onChange={(e) => setDaysAgo(parseInt(e.target.value, 10) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Symptom Description */}
          <div className="space-y-2">
            <label htmlFor="symptoms-input" className="block text-sm font-bold text-neutral-900">
              {t.scan.symptoms_label} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="symptoms-input"
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={t.scan.symptoms_placeholder}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-none placeholder:text-neutral-500"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div role="alert" className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-base shadow-sm transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>{t.scan.analyzing}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-emerald-300" />
                <span>{t.scan.submit_scan}</span>
              </>
            )}
          </button>
        </form>
      ) : (
        /* Scan Result Assessment View */
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                {scanResult.crop_name} • {scanResult.category.toUpperCase()}
              </span>
              <h2 className="text-2xl font-bold text-neutral-900 mt-2">
                {scanResult.suspected_issue}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500">Confidence:</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800">
                {Math.round(scanResult.confidence_score * 100)}% Indicative
              </span>
            </div>
          </div>

          {/* Expert Guidance Alert */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed font-medium">
              {t.scan.expert_notice}
            </p>
          </div>

          {/* Preliminary assessment description */}
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
              {language === 'hi' ? 'प्रारंभिक मूल्यांकन' : 'Preliminary Diagnostic Findings'}
            </h3>
            <p className="text-sm sm:text-base text-neutral-800 leading-relaxed bg-[#fbfbf9] p-4 rounded-xl border border-neutral-200">
              {scanResult.preliminary_assessment}
            </p>
          </div>

          {/* Physical verification checks */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>{language === 'hi' ? 'खेत में स्वयं जांच करें (शारीरिक परीक्षण)' : 'Physical Verification Checks to Perform'}</span>
            </h3>
            <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200 space-y-2">
              {scanResult.physical_checks.map((chk, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-emerald-950">
                  <span className="font-bold text-emerald-800 shrink-0">•</span>
                  <span>{chk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Safe immediate actions */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
              {language === 'hi' ? 'सुरक्षित प्राथमिक उपचार (अहानिकर कदम)' : 'Safe Immediate Remedial Actions'}
            </h3>
            <div className="space-y-2">
              {scanResult.safe_immediate_actions.map((act, idx) => (
                <div key={idx} className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-sm text-neutral-800 flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-800 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{act}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Long-term prevention */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
              {language === 'hi' ? 'भविष्य में रोग रोकथाम के उपाय' : 'Cultural & Long-Term Prevention Measures'}
            </h3>
            <ul className="list-disc pl-5 text-sm text-neutral-800 space-y-1">
              {scanResult.preventive_measures.map((prev, idx) => (
                <li key={idx}>{prev}</li>
              ))}
            </ul>
          </div>

          {/* Actions: Scan another, Back to history */}
          <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 text-white font-bold text-sm hover:bg-emerald-900 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{language === 'hi' ? 'दूसरी फसल की जांच करें' : 'Scan Another Leaf / Problem'}</span>
            </button>

            <span className="text-xs text-neutral-500">
              Saved automatically to <a href="/history" className="text-emerald-800 underline font-semibold">My Records</a>
            </span>
          </div>
        </div>
      )}

    </div>
  );
}
