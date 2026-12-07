'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Volume2, 
  VolumeX, 
  Clock, 
  CheckCircle2, 
  Sparkles
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { getLessonBySlug } from '@/services/learning';

export function LessonClient({ slug }: { slug: string }) {
  const { t, language } = useLanguage();
  const lesson = getLessonBySlug(slug);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSupported(true);
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!lesson) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C221D] dark:text-[#EFF5EE]">Lesson Not Found</h1>
        <p className="text-sm text-[#556358] dark:text-[#AFC0B0]">The requested learning guide does not exist.</p>
        <Link href="/learn" className="min-h-[44px] inline-flex items-center gap-2 text-[#1E4D2B] dark:text-[#7AD692] font-semibold text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Learning Centre</span>
        </Link>
      </div>
    );
  }

  const isHindi = language === 'hi';
  const displayTitle = isHindi ? lesson.hindi_title : lesson.title;
  const displaySummary = isHindi ? lesson.hindi_summary : lesson.summary;
  const displayChecklist = isHindi ? lesson.hindi_practical_checklist : lesson.practical_checklist;

  const toggleAudio = () => {
    if (!speechSupported) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = `${displayTitle}. ${displaySummary}. ${lesson.sections
      .map((s) => `${isHindi ? s.hindi_heading : s.heading}. ${isHindi ? s.hindi_content : s.content}`)
      .join('. ')}`;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = isHindi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.95;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <article className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <Link
          href="/learn"
          className="min-h-[44px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E4D2B] dark:text-[#7AD692] hover:text-[#163920] dark:hover:text-[#8CE0A0] transition-colors py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isHindi ? 'ज्ञान केंद्र सूची पर वापस जाएं' : 'Back to Learning Centre'}</span>
        </Link>
      </div>

      <div className="space-y-3.5 border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold uppercase tracking-wider text-[#1C221D] dark:text-[#EFF5EE] bg-[#EDF4E9] dark:bg-[#1E3325] px-3 py-1 rounded-full border border-[#4A7C59]/30 dark:border-[#2C3D30] text-[11px]">
            {lesson.category}
          </span>

          <span className="flex items-center gap-1.5 text-[#556358] dark:text-[#AFC0B0] font-medium">
            <Clock className="w-3.5 h-3.5 text-[#4A7C59] dark:text-[#66BA7E]" />
            <span>{lesson.read_time_minutes} {t.learn.read_time}</span>
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight leading-tight">
          {displayTitle}
        </h1>

        <p className="text-sm sm:text-base text-[#556358] dark:text-[#AFC0B0] leading-relaxed">
          {displaySummary}
        </p>

        {speechSupported && (
          <div className="pt-1.5">
            <button
              type="button"
              onClick={toggleAudio}
              className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-xs transition-all shadow-xs ${
                isSpeaking
                  ? 'bg-amber-600 text-white hover:bg-amber-700 animate-pulse'
                  : 'bg-[#1E4D2B] dark:bg-[#236335] text-white hover:bg-[#163920] dark:hover:bg-[#2C7841]'
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>{t.learn.stop_audio}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>{t.learn.listen_audio}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {lesson.sections.map((sec, idx) => (
          <section key={idx} className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight">
              {isHindi ? sec.hindi_heading : sec.heading}
            </h2>
            <p className="text-sm text-[#1C221D] dark:text-[#EFF5EE]/90 leading-relaxed whitespace-pre-line">
              {isHindi ? sec.hindi_content : sec.content}
            </p>
          </section>
        ))}
      </div>

      <div className="bg-[#F7F8F5] dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-4 sm:p-6 space-y-3.5 shadow-xs">
        <h3 className="text-base font-bold text-[#1C221D] dark:text-[#EFF5EE] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4A7C59] dark:text-[#66BA7E]" />
          <span>{t.learn.checklist_title}</span>
        </h3>

        <div className="space-y-2">
          {displayChecklist.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 bg-white dark:bg-[#1E2A22] p-3 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] text-xs sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] shadow-2xs">
              <span className="w-5 h-5 rounded-full bg-[#1E4D2B] dark:bg-[#236335] text-white font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 bg-[#EDF4E9] dark:bg-[#1E3325] rounded-2xl border border-[#4A7C59]/30 dark:border-[#2C3D30] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-[#1C221D] dark:text-[#EFF5EE]">
            {isHindi ? 'क्या आपके खेत में इस विषय से जुड़ा कोई सवाल है?' : 'Have a question about this topic for your farm?'}
          </h4>
          <p className="text-xs text-[#556358] dark:text-[#AFC0B0]">
            {isHindi ? 'किसान साथी एआई सहायक से तुरंत पूछें' : 'Ask Kisan Saathi AI assistant for tailored guidance.'}
          </p>
        </div>

        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#1E4D2B] dark:bg-[#236335] text-white rounded-xl text-xs sm:text-sm font-medium hover:bg-[#163920] dark:hover:bg-[#2C7841] whitespace-nowrap transition-colors shadow-xs"
        >
          <span>{t.hero.cta_primary}</span>
          <Sparkles className="w-3.5 h-3.5 text-emerald-100" />
        </Link>
      </div>
    </article>
  );
}
