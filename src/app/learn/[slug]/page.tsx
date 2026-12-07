import React, { Suspense } from 'react';
import { LEARNING_LESSONS } from '@/services/learning';
import { LessonClient } from './LessonClient';

export function generateStaticParams() {
  return LEARNING_LESSONS.map((lesson) => ({
    slug: lesson.slug,
  }));
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-neutral-600 dark:text-[#AFC0B0]">Loading lesson...</div>}>
      <LessonClient slug={slug} />
    </Suspense>
  );
}
