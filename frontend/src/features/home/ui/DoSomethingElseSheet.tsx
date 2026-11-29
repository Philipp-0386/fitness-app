'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import type { ActiveProgram } from '@/features/programs';
import type { Routine } from '@/features/routines';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { listRowClass } from '@/shared/ui/list';
import { Sheet } from '@/shared/ui/sheet';

type DoSomethingElseSheetProps = {
  program: ActiveProgram;
  routines: Routine[];
  onStartDay: (dayId: number) => void;
  onStartRoutine: (routineId: number) => void;
  onSkip: () => void;
  onClose: () => void;
};

const rowClass = cn(
  listRowClass,
  'px-1 hover:bg-field-on-overlay active:bg-field-on-overlay',
);

//the caller mounts it while open
export default function DoSomethingElseSheet({
  program,
  routines,
  onStartDay,
  onStartRoutine,
  onSkip,
  onClose,
}: DoSomethingElseSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const t = useTranslations('userHome.today');
  const tCommon = useTranslations('common');

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const { dayId, nextTrainingDayId } = program.currentDay;
  const dueDayId = nextTrainingDayId ?? dayId;
  const current = program.days.find((day) => day.id === dayId)!;
  const programRoutineIds = new Set(program.days.map((day) => day.routine?.id));

  const days = program.days.flatMap((day, index) =>
    day.routine && day.id !== dueDayId
      ? [{ id: day.id, number: index + 1, routine: day.routine }]
      : [],
  );
  const otherRoutines = routines.filter((routine) => !programRoutineIds.has(routine.id));

  function pick(action: () => void) {
    dialogRef.current?.close();
    action();
  }

  return (
    <Sheet ref={dialogRef} onClose={onClose} aria-labelledby="something-else-title">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 id="something-else-title" className="text-title">
          {t('somethingElse')}
        </h2>
        <Button
          type="button"
          variant="text"
          size="sm"
          onClick={() => dialogRef.current?.close()}
        >
          {tCommon('cancel')}
        </Button>
      </div>

      {days.length > 0 && (
        <section aria-labelledby="something-else-program" className="mt-2">
          <h3 id="something-else-program" className="text-meta text-text-secondary">
            {t('yourProgram')}
          </h3>
          <ul className="divide-y divide-field-on-overlay">
            {days.map((day) => (
              <li key={day.id}>
                <button
                  type="button"
                  onClick={() => pick(() => onStartDay(day.id))}
                  className={rowClass}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {day.routine.name}
                    </span>
                    <span className="block text-meta text-text-secondary tabular-nums">
                      {t('dayMeta', {
                        number: day.number,
                        count: day.routine.exerciseNames.length,
                      })}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {otherRoutines.length > 0 && (
        <section aria-labelledby="something-else-routines" className="mt-4">
          <h3 id="something-else-routines" className="text-meta text-text-secondary">
            {t('otherRoutines')}
          </h3>
          <ul className="divide-y divide-field-on-overlay">
            {otherRoutines.map((routine) => (
              <li key={routine.id}>
                <button
                  type="button"
                  onClick={() => pick(() => onStartRoutine(routine.id))}
                  className={rowClass}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{routine.name}</span>
                    <span className="block text-meta text-text-secondary tabular-nums">
                      {tCommon('exerciseCount', { count: routine.exerciseCount })}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {current.routine && (
        <div className="mt-4 border-t border-field-on-overlay pt-2">
          <Button
            type="button"
            variant="text"
            className="w-full hover:bg-field-on-overlay active:bg-field-on-overlay"
            onClick={() => pick(onSkip)}
          >
            {t('skip', { name: current.routine.name })}
          </Button>
        </div>
      )}
    </Sheet>
  );
}
