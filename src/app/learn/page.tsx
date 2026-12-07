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
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-[#1E4D2B] dark:text-[#7AD692]" />
          <span>{t.learn.title}</span>
        </h1>
        <p className="mt-1 text-sm text-[#556358] dark:text-[#AFC0B0]">
          {t.learn.subtitle}
        </p>
      </div>

      {/* Hero Tip Banner */}
      <div className="bg-[#EDF4E9] dark:bg-[#1E3325] border border-[#4A7C59]/30 dark:border-[#2C3D30] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
        <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#17201A] text-[#1E4D2B] dark:text-[#7AD692] border border-[#4A7C59]/20 dark:border-[#2C3D30] flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5 text-[#4A7C59] dark:text-[#66BA7E]" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#1C221D] dark:text-[#EFF5EE]">
            {language === 'hi' ? 'किसानों के लिए व्यावहारिक और सरल भाषा में ज्ञान' : 'Practical Knowledge in Simple Language'}
          </h2>
          <p className="text-xs sm:text-sm text-[#1C221D]/80 dark:text-[#EFF5EE]/85 leading-relaxed">
            {language === 'hi'
              ? 'ये सभी पाठ भारतीय कृषि अनुसंधान परिषद (ICAR) और राज्य कृषि विश्वविद्यालयों के सत्यापित सिद्धांतों पर आधारित हैं। आप किसी भी पाठ को अपनी भाषा में सुन भी सकते हैं।'
              : 'All lessons are curated from verified ICAR and Agricultural University extension materials. Each module includes a practical field checklist and audio voice-reading support.'}
          </p>
        </div>
      </div>

      {/* Lessons List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {LEARNING_LESSONS.map((lesson) => (
          <div
            key={lesson.slug}
            className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#1C221D] dark:text-[#EFF5EE] bg-[#EDF4E9] dark:bg-[#1E3325] px-2.5 py-0.5 rounded-full border border-[#4A7C59]/30 dark:border-[#2C3D30] text-[11px]">
                  {lesson.category}
                </span>

                <span className="flex items-center gap-1 text-[#556358] dark:text-[#AFC0B0]">
                  <Clock className="w-3.5 h-3.5 text-[#4A7C59] dark:text-[#66BA7E]" />
                  <span>{lesson.read_time_minutes} {t.learn.read_time}</span>
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#1C221D] dark:text-[#EFF5EE] leading-snug">
                {language === 'hi' ? lesson.hindi_title : lesson.title}
              </h2>

              <p className="text-xs sm:text-sm text-[#556358] dark:text-[#AFC0B0] leading-relaxed">
                {language === 'hi' ? lesson.hindi_summary : lesson.summary}
              </p>
            </div>

            <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#2C3D30] flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs text-[#556358] dark:text-[#AFC0B0]">
                <Volume2 className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
                <span>Audio available</span>
              </span>

              <Link
                href={`/learn/${lesson.slug}`}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E4D2B] dark:text-[#7AD692] hover:text-[#163920] dark:hover:text-[#8CE0A0] px-2 py-1 transition-colors"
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
