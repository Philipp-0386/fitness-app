'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import type { ActiveProgram } from '@/features/programs';
import { setCurrentDay } from '@/features/programs/client/set-current-day.client';
import type { Routine } from '@/features/routines';
import { startWorkout } from '@/features/workouts/client/start-workout.client';
import type { StartWorkoutPayload } from '@/features/workouts/types/api.types';
import { ApiError } from '@/shared/api/errors/api-error';
import { useErrorMessage } from '@/shared/api/errors/use-error-message';
import { Button } from '@/shared/ui/button';
import DoSomethingElseSheet from './DoSomethingElseSheet';

type TodayCardProps = {
  program: ActiveProgram;
  /** Own routines, offered in the sheet next to the program's days. */
  routines: Routine[];
};

export default function TodayCard({ program, routines }: TodayCardProps) {
  const [pending, setPending] = useState<'start' | 'move' | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('userHome.today');
  const tPrograms = useTranslations('programs');
  const tWorkouts = useTranslations('workouts');
  const errorMessage = useErrorMessage();

  const { dayId, followingDayId, nextTrainingDayId } = program.currentDay;
  const current = program.days.find((day) => day.id === dayId)!;
  const due = program.days.find((day) => day.id === (nextTrainingDayId ?? dayId))!;
  // null if deleted routines left the program with rest days only
  const dueRoutine = due.routine;

  async function start(payload: StartWorkoutPayload) {
    if (pending) return;
    setPending('start');
    try {
      await startWorkout(payload);
      router.push('/workout');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        router.push('/workout');
        return;
      }
      setPending(null);
      if (
        err instanceof ApiError &&
        (err.code === 'PROGRAM_DAY_NOT_FOUND' || err.code === 'REST_DAY_NOT_STARTABLE')
      ) {
        toast.error(t('programChanged'));
        router.refresh();
        return;
      }
      toast.error(errorMessage(err));
    }
  }

  async function moveTo(targetDayId: number) {
    if (pending) return;
    setPending('move');
    try {
      await setCurrentDay(targetDayId);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'WORKOUT_IN_PROGRESS') {
        toast.error(t('workoutRunning'));
      } else if (
        err instanceof ApiError &&
        (err.code === 'PROGRAM_DAY_NOT_FOUND' || err.code === 'ACTIVE_PROGRAM_NOT_FOUND')
      ) {
        toast.error(t('programChanged'));
      } else {
        toast.error(errorMessage(err));
      }
    }
    setPending(null);
    router.refresh();
  }

  return (
    <section
      className="mt-3 rounded-card bg-surface px-4 pt-5 pb-4"
      aria-labelledby="today-title"
    >
      {current.routine ? (
        <>
          <h2 id="today-title" className="text-display">
            {current.routine.name}
          </h2>
          <p className="mt-1 line-clamp-2 text-text-secondary">
            {current.routine.exerciseNames.length === 0
              ? tPrograms('noExercises')
              : current.routine.exerciseNames.join(', ')}
          </p>
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="mt-4"
            onClick={() => start({ programDayId: due.id })}
            disabled={pending !== null}
          >
            {pending === 'start'
              ? tWorkouts('starting')
              : t('startName', { name: current.routine.name })}
          </Button>
        </>
      ) : (
        <>
          <h2 id="today-title" className="text-display">
            {tPrograms('restDay')}
          </h2>
          {dueRoutine && (
            <>
              <p className="mt-1 text-text-secondary">
                {t('next', { name: dueRoutine.name })}
              </p>
              <Button
                type="button"
                variant="primary"
                size="lg"
                className="mt-4"
                onClick={() => start({ programDayId: due.id })}
                disabled={pending !== null}
              >
                {pending === 'start'
                  ? tWorkouts('starting')
                  : t('startName', { name: dueRoutine.name })}
              </Button>
            </>
          )}
          <Button
            type="button"
            className="mt-4 w-full"
            onClick={() => moveTo(followingDayId)}
            disabled={pending !== null}
          >
            {pending === 'move' ? t('saving') : t('restDayDone')}
          </Button>
        </>
      )}
      <Button
        type="button"
        variant="text"
        className="mt-2 w-full"
        onClick={() => setSheetOpen(true)}
        disabled={pending !== null}
      >
        {t('somethingElse')}
      </Button>

      {sheetOpen && (
        <DoSomethingElseSheet
          program={program}
          routines={routines}
          onStartDay={(id) => start({ programDayId: id })}
          onStartRoutine={(id) => start({ routineId: id })}
          onSkip={() => moveTo(followingDayId)}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </section>
  );
}
