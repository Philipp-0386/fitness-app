import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { WorkoutCalendarCard, fetchWorkoutCalendar } from '@/features/analytics';
import { requireSession } from '@/shared/auth/session';

export default async function ProgressPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  await requireSession();

  const { month } = await searchParams;
  if (
    month !== undefined &&
    (typeof month !== 'string' || !/^[12]\d{3}-(0[1-9]|1[0-2])$/.test(month))
  ) {
    redirect('/progress');
  }

  const [t, calendar] = await Promise.all([
    getTranslations('progress'),
    fetchWorkoutCalendar(month),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-app flex-1 flex-col px-4 pt-4 pb-8">
      <h1 className="text-display">{t('title')}</h1>
      <WorkoutCalendarCard calendar={calendar} />
      <p className="mt-6 text-text-secondary">{t('text')}</p>
    </main>
  );
}
