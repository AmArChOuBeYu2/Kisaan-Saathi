'use client';

import React from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  Clock, 
  ArrowRight, 
  Volume2, 
  Lightbulb
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { LEARNING_LESSONS } from '@/services/learning';

export default function LearnIndexPage() {
  const { t, language } = useLanguage();

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
          <BookOpen className="w-8 h-8 text-emerald-800" />
          <span>{t.learn.title}</span>
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {t.learn.subtitle}
        </p>
      </div>

      {/* Hero Tip Banner */}
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-6 flex items-start gap-4 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-800 text-white flex items-center justify-center shrink-0">
          <Lightbulb className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-emerald-950">
            {language === 'hi' ? 'किसानों के लिए व्यावहारिक और सरल भाषा में ज्ञान' : 'Practical Knowledge in Simple Language'}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-900/80 leading-relaxed">
            {language === 'hi'
              ? 'ये सभी पाठ भारतीय कृषि अनुसंधान परिषद (ICAR) और राज्य कृषि विश्वविद्यालयों के सत्यापित सिद्धांतों पर आधारित हैं। आप किसी भी पाठ को अपनी भाषा में सुन भी सकते हैं।'
              : 'All lessons are curated from verified ICAR and Agricultural University extension materials. Each module includes a practical field checklist and audio voice-reading support.'}
          </p>
        </div>
      </div>

      {/* Lessons List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LEARNING_LESSONS.map((lesson) => (
          <div
            key={lesson.slug}
            className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  {lesson.category}
                </span>

                <span className="flex items-center gap-1 text-neutral-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{lesson.read_time_minutes} {t.learn.read_time}</span>
                </span>
              </div>

              <h2 className="text-lg font-bold text-neutral-900 leading-snug">
                {language === 'hi' ? lesson.hindi_title : lesson.title}
              </h2>

              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {language === 'hi' ? lesson.hindi_summary : lesson.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Audio available</span>
              </span>

              <Link
                href={`/learn/${lesson.slug}`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-800 hover:text-emerald-950 transition-colors"
              >
                <span>{language === 'hi' ? 'पाठ पढ़ें व सुनें' : 'Read & Listen'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
