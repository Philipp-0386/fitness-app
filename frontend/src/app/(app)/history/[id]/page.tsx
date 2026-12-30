import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { WorkoutDetailView, fetchWorkoutById } from '@/features/workouts';
import { ApiError } from '@/shared/api/errors/api-error';
import { requireSession } from '@/shared/auth/session';

export default async function WorkoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[]; month?: string | string[] }>;
}) {
  await requireSession();

  const { id } = await params;
  const { from, month } = await searchParams;
  const workout = await fetchWorkoutById(id).catch((error) => {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400))
      notFound();
    throw error;
  });

  const tNav = await getTranslations('nav');
  const back =
    from === 'today'
      ? { href: '/dashboard', label: tNav('today') }
      : from === 'progress'
        ? {
            href:
              typeof month === 'string'
                ? `/progress?month=${encodeURIComponent(month)}`
                : '/progress',
            label: tNav('progress'),
          }
        : undefined;

  return <WorkoutDetailView workout={workout} back={back} />;
}
