'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Sprout, 
  ShieldCheck, 
  ScanLine, 
  CloudSun, 
  Cpu, 
  Calculator,
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { ConversationalAssistant } from '@/components/ConversationalAssistant';

export default function HomePage() {
  const { language } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Conversational Assistant Welcome Header */}
      <section className="text-center space-y-3 pt-2 sm:pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-900 shadow-2xs">
          <Sprout className="w-3.5 h-3.5 text-emerald-700" />
          <span>{language === 'hi' ? 'डिजिटल कृषि साथी • AI व ICAR ज्ञान' : 'Digital Farming Companion • AI & ICAR Agronomy'}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 tracking-tight leading-tight">
          {language === 'hi' ? 'किसान साथी कृषि सहायक' : 'Kisan Saathi Farming Assistant'}
        </h1>

        <p className="text-sm sm:text-base text-neutral-600 max-w-2xl mx-auto leading-relaxed">
          {language === 'hi'
            ? 'अपनी फसल की समस्या, मौसम की मार, या कृषि यंत्र सब्सिडी के बारे में बोलकर या लिखकर पूछें। सीधे व्यावहारिक सलाह पाएं।'
            : 'Ask any question about crop health, weather protection, irrigation schedules, or equipment subsidies by voice or text.'}
        </p>
      </section>

      {/* Main Clean Conversational AI Assistant */}
      <section className="bg-white/80 backdrop-blur border border-neutral-200/90 rounded-3xl p-4 sm:p-7 shadow-sm">
        <ConversationalAssistant compactHeader={true} />
      </section>

      {/* Subtle Utility Quick Links (No giant redundant feature cards) */}
      <section className="border-t border-neutral-200/70 pt-6">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 text-center mb-3">
          {language === 'hi' ? 'विशिष्ट कृषि साधन' : 'Specialized Field Modules'}
        </p>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            href="/scan"
            className="flex items-center gap-2 p-3 rounded-2xl bg-white border border-neutral-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-xs font-semibold text-neutral-800 transition-colors shadow-2xs group"
          >
            <ScanLine className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="truncate">{language === 'hi' ? 'पत्ती स्कैन करें' : 'Crop Vision Scan'}</span>
            <ArrowRight className="w-3 h-3 text-neutral-400 group-hover:text-emerald-700 ml-auto shrink-0" />
          </Link>

          <Link
            href="/weather"
            className="flex items-center gap-2 p-3 rounded-2xl bg-white border border-neutral-200 hover:border-amber-300 hover:bg-amber-50/40 text-xs font-semibold text-neutral-800 transition-colors shadow-2xs group"
          >
            <CloudSun className="w-4 h-4 text-amber-700 shrink-0" />
            <span className="truncate">{language === 'hi' ? 'मौसम सलाह' : 'Live Forecast'}</span>
            <ArrowRight className="w-3 h-3 text-neutral-400 group-hover:text-amber-700 ml-auto shrink-0" />
          </Link>

          <Link
            href="/technology"
            className="flex items-center gap-2 p-3 rounded-2xl bg-white border border-neutral-200 hover:border-blue-300 hover:bg-blue-50/40 text-xs font-semibold text-neutral-800 transition-colors shadow-2xs group"
          >
            <Cpu className="w-4 h-4 text-blue-700 shrink-0" />
            <span className="truncate">{language === 'hi' ? 'कृषि उपकरण' : 'Equipment Search'}</span>
            <ArrowRight className="w-3 h-3 text-neutral-400 group-hover:text-blue-700 ml-auto shrink-0" />
          </Link>

          <Link
            href="/economics"
            className="flex items-center gap-2 p-3 rounded-2xl bg-white border border-neutral-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-xs font-semibold text-neutral-800 transition-colors shadow-2xs group"
          >
            <Calculator className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="truncate">{language === 'hi' ? 'लागत-बचत हिसाब' : 'Payback ROI'}</span>
            <ArrowRight className="w-3 h-3 text-neutral-400 group-hover:text-emerald-700 ml-auto shrink-0" />
          </Link>
        </div>
      </section>

      {/* Trust & Transparency Banner */}
      <section className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex items-start sm:items-center gap-3.5 shadow-2xs">
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-0.5 text-xs text-amber-950">
          <h2 className="font-bold">
            {language === 'hi' ? 'विश्वसनीयता व पारदर्शिता' : 'Farmer Trust & Agronomic Safety'}
          </h2>
          <p className="text-amber-900/80 leading-relaxed">
            {language === 'hi'
              ? 'किसान साथी भारतीय कृषि अनुसंधान परिषद (ICAR) एवं मौसम विज्ञान विभाग के मानकों पर आधारित है। एआई सुझावों को हमेशा नजदीकी कृषि विशेषज्ञ से भी प्रमाणित करें।'
              : 'Kisan Saathi is built on verified ICAR agronomic guidelines and Open-Meteo satellite observations. Always corroborate critical pesticide applications with your local KVK.'}
          </p>
        </div>
      </section>

    </div>
  );
}
