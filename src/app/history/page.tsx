'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  History, 
  Trash2, 
  ExternalLink, 
  MessageSquare, 
  ScanLine, 
  CloudSun, 
  Calculator
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { SavedHistoryItem } from '@/types';

export default function HistoryPage() {
  const { t, language } = useLanguage();

  const [historyItems, setHistoryItems] = useState<SavedHistoryItem[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<SavedHistoryItem | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('kisan_user_history');
      if (saved) {
        setHistoryItems(JSON.parse(saved));
      }
    } catch {}
  }, []);

  const handleDelete = (id: string) => {
    const updated = historyItems.filter(item => item.id !== id);
    setHistoryItems(updated);
    try {
      localStorage.setItem('kisan_user_history', JSON.stringify(updated));
    } catch {}
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
  };

  const handleClearAll = () => {
    if (confirm(language === 'hi' ? 'क्या आप सभी सहेजे गए रिकॉर्ड हटाना चाहते हैं?' : 'Are you sure you want to delete all saved records?')) {
      setHistoryItems([]);
      try {
        localStorage.removeItem('kisan_user_history');
      } catch {}
      setSelectedItem(null);
    }
  };

  const filtered = filterType === 'all' 
    ? historyItems 
    : historyItems.filter(i => i.type === filterType);

  const getIcon = (type: string) => {
    switch (type) {
      case 'assistant_chat': return MessageSquare;
      case 'crop_scan': return ScanLine;
      case 'weather_advisory': return CloudSun;
      case 'economics_calculation': return Calculator;
      default: return History;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
            <History className="w-8 h-8 text-emerald-800" />
            <span>{t.history.title}</span>
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {t.history.subtitle}
          </p>
        </div>

        {historyItems.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors"
          >
            {language === 'hi' ? 'सभी रिकॉर्ड साफ़ करें' : 'Clear All Records'}
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: language === 'hi' ? 'सभी रिकॉर्ड' : 'All Records' },
          { id: 'assistant_chat', label: t.nav.assistant },
          { id: 'crop_scan', label: t.nav.scan },
          { id: 'weather_advisory', label: t.nav.weather },
          { id: 'economics_calculation', label: t.nav.economics },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              filterType === tab.id
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-3xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto">
            <History className="w-6 h-6" />
          </div>
          <p className="text-base font-bold text-neutral-800">
            {t.history.empty}
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              href="/assistant"
              className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold hover:bg-emerald-900"
            >
              {t.hero.cta_primary}
            </Link>
            <Link
              href="/scan"
              className="px-4 py-2 bg-neutral-100 text-neutral-800 rounded-xl text-xs font-bold hover:bg-neutral-200"
            >
              {t.hero.cta_secondary}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(item => {
            const Icon = getIcon(item.type);
            return (
              <div
                key={item.id}
                className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.type.replace('_', ' ')}</span>
                    </span>

                    <span className="text-[11px] text-neutral-500">
                      {new Date(item.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-neutral-900 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-neutral-600 line-clamp-3 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950"
                  >
                    <span>{t.history.view_details}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={t.history.delete}
                    className="p-1.5 text-neutral-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Dialog for Record Details */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {selectedItem.type.replace('_', ' ')}
                </span>
                <h3 className="text-xl font-bold text-neutral-900 mt-2">
                  {selectedItem.title}
                </h3>
                <span className="text-xs text-neutral-500">
                  {new Date(selectedItem.created_at).toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="text-neutral-500 hover:text-neutral-800 p-2 rounded-full hover:bg-neutral-100"
              >
                ✕
              </button>
            </div>

            <div className="text-sm text-neutral-800 space-y-3">
              <p className="font-semibold text-neutral-900">Summary:</p>
              <p className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 leading-relaxed">
                {selectedItem.summary}
              </p>

              {selectedItem.data && (
                <div className="space-y-1">
                  <p className="font-semibold text-neutral-900 text-xs">Structured Record Data:</p>
                  <pre className="text-xs bg-neutral-900 text-emerald-300 p-4 rounded-xl overflow-x-auto max-h-60 font-mono">
                    {JSON.stringify(selectedItem.data, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-neutral-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-5 py-2.5 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
