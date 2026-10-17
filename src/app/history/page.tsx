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
  Calculator,
  RefreshCw,
  CloudCheck,
  HardDrive
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { SavedHistoryItem } from '@/types';
import { fetchUserHistory, deleteUserHistoryItem, clearAllUserHistory } from '@/lib/history';

export default function HistoryPage() {
  const { t, language } = useLanguage();
  const { user, isConfigured } = useAuth();

  const [historyItems, setHistoryItems] = useState<SavedHistoryItem[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<SavedHistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const items = await fetchUserHistory();
      setHistoryItems(items);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  const handleDelete = async (id: string, type?: string) => {
    const updated = historyItems.filter(item => item.id !== id);
    setHistoryItems(updated);
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
    await deleteUserHistoryItem(id, type);
  };

  const handleClearAll = async () => {
    const confirmMsg = language === 'hi' 
      ? 'क्या आप सभी सहेजे गए रिकॉर्ड हटाना चाहते हैं?' 
      : 'Are you sure you want to delete all saved records?';
    if (confirm(confirmMsg)) {
      setHistoryItems([]);
      setSelectedItem(null);
      await clearAllUserHistory();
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
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
              <History className="w-8 h-8 text-emerald-800" />
              <span>{t.history.title}</span>
            </h1>
            {user && isConfigured ? (
              <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                <CloudCheck className="w-3.5 h-3.5" />
                <span>Cloud Synced</span>
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-neutral-600 bg-neutral-100 px-2.5 py-0.5 rounded-full border border-neutral-200 flex items-center gap-1">
                <HardDrive className="w-3.5 h-3.5" />
                <span>On-Device Storage</span>
              </span>
            )}
          </div>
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
      {isLoading ? (
        <div className="bg-white border border-neutral-200 rounded-3xl p-12 text-center space-y-3">
          <RefreshCw className="w-6 h-6 text-emerald-800 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-neutral-600">
            {language === 'hi' ? 'रिकॉर्ड लोड हो रहे हैं...' : 'Loading saved consultations and scans...'}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-3xl p-12 text-center space-y-3">
          <History className="w-12 h-12 text-neutral-300 mx-auto" />
          <p className="text-base font-bold text-neutral-800">{t.history.empty}</p>
          <p className="text-sm text-neutral-500 max-w-md mx-auto">
            {language === 'hi' 
              ? 'जब आप फसल स्कैन करेंगे या मौसम सलाह देखेंगे, वे यहां सहेजे जाएंगे।' 
              : 'As you inspect crops or request weather advisories, your activity will be preserved here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          
          {/* Items Sidebar / List */}
          <div className="md:col-span-1 space-y-3">
            {filtered.map(item => {
              const Icon = getIcon(item.type);
              const isSelected = selectedItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-300 shadow-xs'
                      : 'bg-white border-neutral-200 hover:border-emerald-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold uppercase text-neutral-500">
                        {item.type.replace('_', ' ')}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id, item.type);
                      }}
                      title="Delete record"
                      className="text-neutral-400 hover:text-red-600 p-1 rounded-md"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="font-bold text-neutral-900 text-sm mt-2 line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-600 mt-1 line-clamp-2">
                    {item.summary}
                  </p>
                  <span className="text-[10px] text-neutral-400 block mt-2">
                    {new Date(item.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} • {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Detail View */}
          <div className="md:col-span-2">
            {selectedItem ? (
              <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      {selectedItem.type.replace('_', ' ')}
                    </span>
                    <h2 className="text-xl font-extrabold text-neutral-900 mt-2">
                      {selectedItem.title}
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Saved on {new Date(selectedItem.created_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(selectedItem.id, selectedItem.type)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Structured Payload Rendering */}
                <div className="space-y-4 text-sm text-neutral-800">
                  <p className="text-neutral-700 leading-relaxed font-medium">
                    {selectedItem.summary}
                  </p>

                  {/* Detail based on type */}
                  {selectedItem.type === 'crop_scan' && selectedItem.data && (
                    <div className="space-y-4 pt-2">
                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200/80 space-y-2">
                        <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-900">
                          Preliminary Field Assessment
                        </h4>
                        <p className="text-xs text-emerald-950">
                          {selectedItem.data.preliminary_assessment}
                        </p>
                      </div>

                      {selectedItem.data.immediate_actions && (
                        <div className="space-y-1.5">
                          <h4 className="font-bold text-xs uppercase tracking-wider text-neutral-700">
                            Recommended Immediate Actions
                          </h4>
                          <ul className="list-disc pl-5 text-xs text-neutral-600 space-y-1">
                            {selectedItem.data.immediate_actions.map((act: string, i: number) => (
                              <li key={i}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedItem.type === 'weather_advisory' && selectedItem.data && (
                    <div className="space-y-3 pt-2">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                          <span className="text-[11px] text-neutral-500 block">Temperature</span>
                          <span className="text-base font-bold text-neutral-900">
                            {selectedItem.data.current?.temp_c}°C
                          </span>
                        </div>
                        <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                          <span className="text-[11px] text-neutral-500 block">Humidity</span>
                          <span className="text-base font-bold text-neutral-900">
                            {selectedItem.data.current?.humidity}%
                          </span>
                        </div>
                        <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                          <span className="text-[11px] text-neutral-500 block">Wind</span>
                          <span className="text-base font-bold text-neutral-900">
                            {selectedItem.data.current?.wind_kph} km/h
                          </span>
                        </div>
                        <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                          <span className="text-[11px] text-neutral-500 block">Condition</span>
                          <span className="text-base font-bold text-neutral-900">
                            {selectedItem.data.current?.condition_text}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedItem.type === 'economics_calculation' && selectedItem.data && (
                    <div className="space-y-3 pt-2">
                      <div className="bg-[#fcfbf9] p-4 rounded-xl border border-neutral-200 space-y-2">
                        <p className="text-xs">
                          <span className="font-bold">Net Cost:</span> ₹{selectedItem.data.net_equipment_cost?.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs">
                          <span className="font-bold">Annual Savings:</span> ₹{selectedItem.data.estimated_annual_savings?.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs">
                          <span className="font-bold">Payback Period:</span> {selectedItem.data.payback_period_years} years ({selectedItem.data.payback_period_seasons} seasons)
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-neutral-100 flex justify-end">
                  <Link
                    href={
                      selectedItem.type === 'crop_scan' ? '/scan' :
                      selectedItem.type === 'weather_advisory' ? '/weather' :
                      selectedItem.type === 'economics_calculation' ? '/economics' : '/assistant'
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950"
                  >
                    <span>Open Module</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-neutral-200 rounded-3xl p-12 text-center text-neutral-500 text-sm">
                Select an item on the left to view complete assessment details and agronomic advisories.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
