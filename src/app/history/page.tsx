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
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2.5">
              <History className="w-7 h-7 text-[#1E4D2B] dark:text-[#7AD692]" />
              <span>{t.history.title}</span>
            </h1>
            {user && isConfigured ? (
              <span className="text-[11px] font-semibold text-[#1C221D] dark:text-[#EFF5EE] bg-[#EDF4E9] dark:bg-[#1E3325] px-2.5 py-0.5 rounded-full border border-[#4A7C59]/30 dark:border-[#2C3D30] flex items-center gap-1">
                <CloudCheck className="w-3.5 h-3.5 text-[#4A7C59] dark:text-[#66BA7E]" />
                <span>Cloud Synced</span>
              </span>
            ) : (
              <span className="text-[11px] font-medium text-[#556358] dark:text-[#AFC0B0] bg-[#F7F8F5] dark:bg-[#1E2A22] px-2.5 py-0.5 rounded-full border border-[#DCE4D8] dark:border-[#2C3D30] flex items-center gap-1">
                <HardDrive className="w-3.5 h-3.5 text-[#556358] dark:text-[#AFC0B0]" />
                <span>On-Device Storage</span>
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#556358] dark:text-[#AFC0B0]">
            {t.history.subtitle}
          </p>
        </div>

        {historyItems.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="min-h-[36px] px-3.5 py-1.5 text-xs font-medium text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/45 hover:bg-red-100 dark:hover:bg-red-950/70 border border-red-200 dark:border-red-800/50 rounded-xl transition-colors"
          >
            {language === 'hi' ? 'सभी रिकॉर्ड साफ़ करें' : 'Clear All Records'}
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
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
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterType === tab.id
                ? 'bg-[#1E4D2B] dark:bg-[#236335] text-white shadow-xs'
                : 'bg-[#F7F8F5] dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] border border-[#DCE4D8] dark:border-[#2C3D30] hover:bg-[#EDF4E9] dark:hover:bg-[#263C2C]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main List */}
      {isLoading ? (
        <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-12 text-center space-y-3">
          <RefreshCw className="w-6 h-6 text-[#1E4D2B] dark:text-[#7AD692] animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#556358] dark:text-[#AFC0B0]">
            {language === 'hi' ? 'रिकॉर्ड लोड हो रहे हैं...' : 'Loading saved consultations and scans...'}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-12 text-center space-y-3">
          <History className="w-10 h-10 text-[#556358]/40 dark:text-[#AFC0B0]/40 mx-auto" />
          <p className="text-base font-bold text-[#1C221D] dark:text-[#EFF5EE]">{t.history.empty}</p>
          <p className="text-xs sm:text-sm text-[#556358] dark:text-[#AFC0B0] max-w-md mx-auto">
            {language === 'hi' 
              ? 'जब आप फसल स्कैन करेंगे या मौसम सलाह देखेंगे, वे यहां सहेजे जाएंगे।' 
              : 'As you inspect crops or request weather advisories, your activity will be preserved here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          
          {/* Items Sidebar / List */}
          <div className="md:col-span-1 space-y-2.5">
            {filtered.map(item => {
              const Icon = getIcon(item.type);
              const isSelected = selectedItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#EDF4E9] dark:bg-[#1E3325] border-[#4A7C59]/60 dark:border-[#66BA7E]/60 shadow-xs ring-1 ring-[#4A7C59]/30'
                      : 'bg-white dark:bg-[#17201A] border-[#DCE4D8] dark:border-[#2C3D30] hover:border-[#1E4D2B] dark:hover:border-[#7AD692]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10px] font-semibold uppercase text-[#556358] dark:text-[#AFC0B0]">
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
                      className="text-[#556358] dark:text-[#AFC0B0] hover:text-red-600 dark:hover:text-red-400 p-1 rounded-md"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="font-bold text-[#1C221D] dark:text-[#EFF5EE] text-xs sm:text-sm mt-1.5 line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#556358] dark:text-[#AFC0B0] mt-0.5 line-clamp-2">
                    {item.summary}
                  </p>
                  <span className="text-[10px] text-[#556358] dark:text-[#849686] block mt-1.5">
                    {new Date(item.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} • {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Detail View */}
          <div className="md:col-span-2">
            {selectedItem ? (
              <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-5 sm:p-7 space-y-5 shadow-xs">
                <div className="border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-4 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1C221D] dark:text-[#EFF5EE] bg-[#EDF4E9] dark:bg-[#1E3325] px-2.5 py-0.5 rounded-full border border-[#4A7C59]/30 dark:border-[#2C3D30]">
                      {selectedItem.type.replace('_', ' ')}
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1C221D] dark:text-[#EFF5EE] mt-1.5">
                      {selectedItem.title}
                    </h2>
                    <p className="text-xs text-[#556358] dark:text-[#AFC0B0] mt-0.5">
                      Saved on {new Date(selectedItem.created_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(selectedItem.id, selectedItem.type)}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/45 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Structured Payload Rendering */}
                <div className="space-y-3.5 text-xs sm:text-sm text-[#1C221D] dark:text-[#EFF5EE]">
                  <p className="text-[#1C221D] dark:text-[#EFF5EE] leading-relaxed">
                    {selectedItem.summary}
                  </p>

                  {/* Detail based on type */}
                  {selectedItem.type === 'crop_scan' && selectedItem.data && (
                    <div className="space-y-3 pt-2">
                      <div className="bg-[#EDF4E9] dark:bg-[#1E3325] p-3.5 rounded-xl border border-[#4A7C59]/30 dark:border-[#2C3D30] space-y-1.5">
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-[#1C221D] dark:text-[#EFF5EE]">
                          Preliminary Field Assessment
                        </h4>
                        <p className="text-xs text-[#1C221D] dark:text-[#EFF5EE]">
                          {selectedItem.data.preliminary_assessment}
                        </p>
                      </div>

                      {selectedItem.data.immediate_actions && (
                        <div className="space-y-1.5">
                          <h4 className="font-semibold text-xs uppercase tracking-wider text-[#556358] dark:text-[#AFC0B0]">
                            Recommended Immediate Actions
                          </h4>
                          <ul className="list-disc pl-5 text-xs text-[#1C221D] dark:text-[#EFF5EE] space-y-1">
                            {selectedItem.data.immediate_actions.map((act: string, i: number) => (
                              <li key={i}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedItem.type === 'weather_advisory' && selectedItem.data && (
                    <div className="space-y-2.5 pt-2">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                          <span className="text-[10px] text-[#556358] dark:text-[#AFC0B0] block font-medium">Temperature</span>
                          <span className="text-sm font-bold text-[#1C221D] dark:text-[#EFF5EE]">
                            {selectedItem.data.current?.temp_c}°C
                          </span>
                        </div>
                        <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                          <span className="text-[10px] text-[#556358] dark:text-[#AFC0B0] block font-medium">Humidity</span>
                          <span className="text-sm font-bold text-[#1C221D] dark:text-[#EFF5EE]">
                            {selectedItem.data.current?.humidity}%
                          </span>
                        </div>
                        <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                          <span className="text-[10px] text-[#556358] dark:text-[#AFC0B0] block font-medium">Wind</span>
                          <span className="text-sm font-bold text-[#1C221D] dark:text-[#EFF5EE]">
                            {selectedItem.data.current?.wind_kph} km/h
                          </span>
                        </div>
                        <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                          <span className="text-[10px] text-[#556358] dark:text-[#AFC0B0] block font-medium">Condition</span>
                          <span className="text-sm font-bold text-[#1C221D] dark:text-[#EFF5EE] truncate block">
                            {selectedItem.data.current?.condition_text}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedItem.type === 'economics_calculation' && selectedItem.data && (
                    <div className="space-y-2.5 pt-2">
                      <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3.5 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] space-y-1.5 text-xs">
                        <p>
                          <span className="font-semibold text-[#556358] dark:text-[#AFC0B0]">Net Cost:</span> ₹{selectedItem.data.net_equipment_cost?.toLocaleString('en-IN')}
                        </p>
                        <p>
                          <span className="font-semibold text-[#556358] dark:text-[#AFC0B0]">Annual Savings:</span> ₹{selectedItem.data.estimated_annual_savings?.toLocaleString('en-IN')}
                        </p>
                        <p>
                          <span className="font-semibold text-[#556358] dark:text-[#AFC0B0]">Payback Period:</span> {selectedItem.data.payback_period_years} years ({selectedItem.data.payback_period_seasons} seasons)
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2C3D30] flex justify-end">
                  <Link
                    href={
                      selectedItem.type === 'crop_scan' ? '/scan' :
                      selectedItem.type === 'weather_advisory' ? '/weather' :
                      selectedItem.type === 'economics_calculation' ? '/economics' : '/'
                    }
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E4D2B] dark:text-[#7AD692] hover:text-[#163920] dark:hover:text-[#8CE0A0] px-3 py-2"
                  >
                    <span>Open Module</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-10 text-center text-[#556358] dark:text-[#AFC0B0] text-xs sm:text-sm">
                Select an item on the left to view complete assessment details and agronomic advisories.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
