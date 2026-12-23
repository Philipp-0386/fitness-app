import { notFound } from 'next/navigation';

import { WorkoutDetailView, fetchWorkoutById } from '@/features/workouts';
import { ApiError } from '@/shared/api/errors/api-error';
import { requireSession } from '@/shared/auth/session';

export default async function WorkoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  await requireSession();

  const { id } = await params;
  const { from } = await searchParams;
  const workout = await fetchWorkoutById(id).catch((error) => {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400))
      notFound();
    throw error;
  });

  return <WorkoutDetailView workout={workout} fromToday={from === 'today'} />;
}
