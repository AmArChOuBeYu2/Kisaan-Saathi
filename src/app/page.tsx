'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Sprout, 
  MessageSquare, 
  ScanLine, 
  CloudSun, 
  Cpu, 
  Calculator, 
  BookOpen, 
  ArrowRight, 
  ShieldCheck 
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function LandingPage() {
  const { t, language } = useLanguage();

  const features = [
    {
      icon: MessageSquare,
      title: t.hero.card_ai_title,
      desc: t.hero.card_ai_desc,
      href: "/assistant",
      cta: language === 'hi' ? "बातचीत शुरू करें" : "Open Assistant",
      tag: "Voice & Text",
      color: "border-emerald-200 bg-emerald-50/40 text-emerald-900"
    },
    {
      icon: ScanLine,
      title: t.hero.card_scan_title,
      desc: t.hero.card_scan_desc,
      href: "/scan",
      cta: language === 'hi' ? "फोटो स्कैन करें" : "Inspect Leaf",
      tag: "Visual Health",
      color: "border-teal-200 bg-teal-50/40 text-teal-900"
    },
    {
      icon: CloudSun,
      title: t.hero.card_weather_title,
      desc: t.hero.card_weather_desc,
      href: "/weather",
      cta: language === 'hi' ? "मौसम सलाह देखें" : "View Forecast",
      tag: "Open-Meteo Real-time",
      color: "border-amber-200 bg-amber-50/40 text-amber-900"
    },
    {
      icon: Cpu,
      title: t.hero.card_tech_title,
      desc: t.hero.card_tech_desc,
      href: "/technology",
      cta: language === 'hi' ? "उपकरण खोजें" : "Explore Equipment",
      tag: "Verified Prices & Subsidies",
      color: "border-blue-200 bg-blue-50/40 text-blue-900"
    },
    {
      icon: Calculator,
      title: t.hero.card_econ_title,
      desc: t.hero.card_econ_desc,
      href: "/economics",
      cta: language === 'hi' ? "बचत का हिसाब लगाएं" : "Calculate Payback",
      tag: "Decision Support",
      color: "border-green-200 bg-green-50/40 text-green-900"
    },
    {
      icon: BookOpen,
      title: t.hero.card_learn_title,
      desc: t.hero.card_learn_desc,
      href: "/learn",
      cta: language === 'hi' ? "ज्ञान केंद्र पढ़ें" : "Read Lessons",
      tag: "Bilingual & Audio",
      color: "border-orange-200 bg-orange-50/40 text-orange-900"
    }
  ];

  return (
    <div className="space-y-16 pb-12">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-emerald-900 via-emerald-950 to-[#122e15] text-white p-8 sm:p-12 lg:p-16 shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-600/60 text-xs sm:text-sm font-medium text-emerald-200">
            <Sprout className="w-4 h-4 text-emerald-400" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
            {t.hero.title}
          </h1>

          <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
            {t.hero.subtitle}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <Link
              href="/assistant"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-white text-emerald-950 font-bold text-base hover:bg-emerald-50 transition-all shadow-md focus:outline-none focus:ring-4 focus:ring-emerald-400"
            >
              <MessageSquare className="w-5 h-5 text-emerald-800" />
              <span>{t.hero.cta_primary}</span>
              <ArrowRight className="w-4 h-4 text-emerald-700" />
            </Link>

            <Link
              href="/scan"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-800/70 hover:bg-emerald-800 text-white font-semibold text-base border border-emerald-600 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-400"
            >
              <ScanLine className="w-5 h-5 text-emerald-300" />
              <span>{t.hero.cta_secondary}</span>
            </Link>
          </div>
        </div>

        {/* Hero Background Visual Overlay */}
        <div className="absolute right-0 bottom-0 top-0 w-full lg:w-1/2 opacity-20 lg:opacity-30 pointer-events-none mix-blend-luminosity overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src="/images/hero-farmer.jpg" 
            alt="Indian farmer using smartphone in field" 
            className="w-full h-full object-cover object-center" 
          />
        </div>
      </section>

      {/* Trust & Transparency Banner */}
      <section className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-amber-950">
            {t.trust_banner.title}
          </h2>
          <p className="text-sm text-amber-900/80 leading-relaxed">
            {t.trust_banner.desc}
          </p>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            {language === 'hi' ? 'हर किसान की जरूरत के लिए समर्पित सुविधाएं' : 'Comprehensive Agricultural Tools'}
          </h2>
          <p className="text-neutral-600 text-sm sm:text-base">
            {language === 'hi' 
              ? 'बिना किसी जटिलता के सीधे अपनी भाषा में कृषि निर्णय लें।' 
              : 'Direct, jargon-free support tailored to your local soil, weather, and farm budget.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-100">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700">
                      {item.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-neutral-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-6 mt-4 border-t border-neutral-100">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950 transition-colors"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Visual Workflow: How it works */}
      <section className="bg-white border border-neutral-200 rounded-3xl p-8 sm:p-12 shadow-sm space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            {t.how_it_works.title}
          </h2>
          <p className="text-neutral-600 text-sm">
            {language === 'hi' 
              ? 'तीन सरल चरणों में सटीक मार्गदर्शन' 
              : 'Three practical steps from symptom to grounded action.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3 p-5 rounded-2xl bg-[#f9f8f5] border border-[#e8e4db]">
            <div className="w-10 h-10 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              1
            </div>
            <h3 className="text-lg font-bold text-neutral-900">{t.how_it_works.step1_title}</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">{t.how_it_works.step1_desc}</p>
          </div>

          <div className="space-y-3 p-5 rounded-2xl bg-[#f9f8f5] border border-[#e8e4db]">
            <div className="w-10 h-10 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              2
            </div>
            <h3 className="text-lg font-bold text-neutral-900">{t.how_it_works.step2_title}</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">{t.how_it_works.step2_desc}</p>
          </div>

          <div className="space-y-3 p-5 rounded-2xl bg-[#f9f8f5] border border-[#e8e4db]">
            <div className="w-10 h-10 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
              3
            </div>
            <h3 className="text-lg font-bold text-neutral-900">{t.how_it_works.step3_title}</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">{t.how_it_works.step3_desc}</p>
          </div>
        </div>
      </section>

      {/* Visual Photo Story Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#f4efe6] rounded-3xl p-6 sm:p-10 border border-[#e2dcd0]">
        <div className="space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 bg-emerald-100 px-3 py-1 rounded-full">
            {language === 'hi' ? 'जमीनी सच्चाई' : 'Field Reality'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 leading-tight">
            {language === 'hi' 
              ? 'आधुनिक तकनीक को किसान की जेब और भाषा के अनुकूल बनाना' 
              : 'Bridging Agricultural Technology with Everyday Farmer Affordability'}
          </h2>
          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
            {language === 'hi'
              ? 'किसान साथी का उद्देश्य किसी भी किसान पर महंगे उपकरणों का बोझ डालना नहीं है। हम आपको सिखाते हैं कि कैसे स्थानीय कस्टम हायरिंग सेंटर से मशीन किराए पर लें, मौसम देखकर खाद-पानी का खर्च बचाएं और घर पर ही प्राथमिक फसल सुरक्षा उपाय करें।'
              : 'Kisan Saathi focuses on practical economics: evaluating whether a tool pays for itself, discovering local rental hubs (Custom Hiring Centres), and understanding soil water tension before running diesel pumps.'}
          </p>
          <div className="pt-2">
            <Link
              href="/economics"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-800 text-white font-semibold text-sm hover:bg-emerald-900 shadow-sm transition-colors"
            >
              <span>{t.hero.card_econ_title}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden shadow-md border border-neutral-300 relative h-72 sm:h-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/smart-irrigation.jpg"
            alt="Farmer with solar drip irrigation installation"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

    </div>
  );
}
