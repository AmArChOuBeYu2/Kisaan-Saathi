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
        <h1 className="text-2xl font-bold text-neutral-900">Lesson Not Found</h1>
        <p className="text-sm text-neutral-600">The requested learning guide does not exist.</p>
        <Link href="/learn" className="inline-flex items-center gap-2 text-emerald-800 font-bold text-sm">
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
    <article className="max-w-3xl mx-auto space-y-8 pb-12">
      <div>
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-800 hover:text-emerald-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isHindi ? 'ज्ञान केंद्र सूची पर वापस जाएं' : 'Back to Learning Centre'}</span>
        </Link>
      </div>

      <div className="space-y-4 border-b border-neutral-200 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {lesson.category}
          </span>

          <span className="flex items-center gap-1.5 text-neutral-500 font-medium">
            <Clock className="w-4 h-4" />
            <span>{lesson.read_time_minutes} {t.learn.read_time}</span>
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
          {displayTitle}
        </h1>

        <p className="text-base sm:text-lg text-neutral-700 leading-relaxed font-medium">
          {displaySummary}
        </p>

        {speechSupported && (
          <div className="pt-2">
            <button
              type="button"
              onClick={toggleAudio}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-xs ${
                isSpeaking
                  ? 'bg-amber-600 text-white hover:bg-amber-700 animate-pulse'
                  : 'bg-emerald-800 text-white hover:bg-emerald-900'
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

      <div className="space-y-8">
        {lesson.sections.map((sec, idx) => (
          <section key={idx} className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
              {isHindi ? sec.hindi_heading : sec.heading}
            </h2>
            <p className="text-sm sm:text-base text-neutral-800 leading-relaxed whitespace-pre-line">
              {isHindi ? sec.hindi_content : sec.content}
            </p>
          </section>
        ))}
      </div>

      <div className="bg-[#f7f5ef] border border-[#e5dfd3] rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
        <h3 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-800" />
          <span>{t.learn.checklist_title}</span>
        </h3>

        <div className="space-y-2.5">
          {displayChecklist.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-neutral-200 text-xs sm:text-sm text-neutral-900 shadow-2xs">
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-emerald-950">
            {isHindi ? 'क्या आपके खेत में इस विषय से जुड़ा कोई सवाल है?' : 'Have a question about this topic for your farm?'}
          </h4>
          <p className="text-xs text-emerald-800">
            {isHindi ? 'किसान साथी एआई सहायक से तुरंत पूछें' : 'Ask Kisan Saathi AI assistant for tailored guidance.'}
          </p>
        </div>

        <Link
          href="/assistant"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold hover:bg-emerald-900 whitespace-nowrap"
        >
          <span>{t.hero.cta_primary}</span>
          <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
        </Link>
      </div>
    </article>
  );
}
