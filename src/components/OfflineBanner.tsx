'use client';

import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [showReconnected, setShowReconnected] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setShowReconnected(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setShowReconnected(true);
      const timer = setTimeout(() => {
        setShowReconnected(false);
      }, 4000);
      return () => clearTimeout(timer);
    };

    if (typeof window !== 'undefined') {
      setIsOffline(!window.navigator.onLine);
      window.addEventListener('offline', handleOffline);
      window.addEventListener('online', handleOnline);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('offline', handleOffline);
        window.removeEventListener('online', handleOnline);
      }
    };
  }, []);

  if (showReconnected) {
    return (
      <div 
        role="status" 
        aria-live="polite"
        className="bg-emerald-700 text-white px-4 py-2.5 text-center text-sm font-medium flex items-center justify-center gap-2 shadow-sm transition-all"
      >
        <Wifi className="w-4 h-4 shrink-0" />
        <span>{t.common.back_online}</span>
      </div>
    );
  }

  if (!isOffline) return null;

  return (
    <div 
      role="alert" 
      aria-live="assertive"
      className="bg-amber-800 text-amber-50 px-4 py-2.5 text-center text-sm font-medium flex items-center justify-center gap-2 shadow-sm"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>{t.common.offline_msg}</span>
    </div>
  );
}
