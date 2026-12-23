import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';

import { useFormatTarget } from '@/features/routines/lib/format-target';
import { TopBar } from '@/shared/layout';
import { Button } from '@/shared/ui/button';
import { formatDuration } from '../lib/format-duration';
import { useFormatSetValues } from '../lib/format-set';
import { TIME_ZONE } from '../lib/group-by-week';
import type { Workout } from '../types/api.types';

const dateOptions = {
  timeZone: TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
} as const;
const timeOptions = { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' } as const;

//a past workout read only: when, how long, and every exercise with its logged sets
export default function WorkoutDetailView({
  workout,
  fromToday,
}: {
  workout: Workout;
  /** Opened from the dashboard, the back link returns there. */
  fromToday: boolean;
}) {
  const formatTarget = useFormatTarget();
  const formatSetValues = useFormatSetValues();
  const t = useTranslations('workouts');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const format = useFormatter();
  const started = new Date(workout.startedAt);
  const setCount = workout.exercises.reduce((sum, entry) => sum + entry.sets.length, 0);

  return (
    <div className="mx-auto flex w-full max-w-app flex-1 flex-col pb-8 lg:max-w-[560px]">
      <TopBar
        backHref={fromToday ? '/dashboard' : '/history'}
        backLabel={fromToday ? tNav('today') : t('history.title')}
        title={workout.name}
        inSplitView
        action={
          workout.status === 'COMPLETED' && (
            <Button asChild size="sm">
              <Link href={`/history/${workout.id}/edit`}>{tCommon('edit')}</Link>
            </Button>
          )
        }
      />

      <p className="mt-1 px-4 text-text-secondary tabular-nums">
        {format.dateTime(started, dateOptions)}, {format.dateTime(started, timeOptions)}
        {workout.endedAt
          ? `-${format.dateTime(new Date(workout.endedAt), timeOptions)}`
          : ''}
      </p>

      <dl className="mx-4 mt-4 grid grid-cols-3 gap-2">
        {[
          {
            label: t('detail.duration'),
            value: workout.endedAt
              ? formatDuration(workout.startedAt, workout.endedAt)
              : t('detail.inProgress'),
          },
          { label: t('detail.sets'), value: String(setCount) },
          { label: t('detail.exercises'), value: String(workout.exercises.length) },
        ].map((stat) => (
          <div key={stat.label}>
            <dt className="text-meta text-text-secondary">{stat.label}</dt>
            <dd className="text-title tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {workout.exercises.length === 0 && (
        <p className="mt-6 px-4 text-text-secondary">{t('detail.empty')}</p>
      )}

      {workout.exercises.map((entry) => {
        const type = entry.exercise.trackingType;
        const target = formatTarget(entry);
        return (
          <section
            key={entry.id}
            className="mx-4 mt-6"
            aria-labelledby={`entry-${entry.id}`}
          >
            <h2 id={`entry-${entry.id}`} className="text-title">
              {entry.exercise.name}
            </h2>
            {(target || entry.exercise.deleted) && (
              <p className="mt-0.5 text-meta text-text-tertiary tabular-nums">
                {[
                  target && t('detail.target', { target }),
                  entry.exercise.deleted && t('detail.deleted'),
                ]
                  .filter(Boolean)
                  .join('. ')}
              </p>
            )}

            {entry.sets.length === 0 ? (
              <p className="mt-2 text-meta text-text-secondary">{t('detail.noSets')}</p>
            ) : (
              <ol className="mt-2 divide-y divide-border-subtle border-y border-border-subtle">
                {entry.sets.map((set, index) => {
                  const workingNumber = entry.sets
                    .slice(0, index + 1)
                    .filter((s) => s.setType === 'WORKING').length;
                  return (
                    <li
                      key={set.clientId}
                      className="grid min-h-11 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2 tabular-nums"
                    >
                      <span
                        className="font-semibold"
                        aria-label={t(`setTitle.${set.setType}`, {
                          number: workingNumber,
                        })}
                      >
                        {set.setType === 'WORKING'
                          ? workingNumber
                          : t(`setShort.${set.setType}`)}
                      </span>
                      <span>{formatSetValues(type, set)}</span>
                      <span className="text-meta text-text-secondary">
                        {set.rpe !== null &&
                          t('detail.rpe', { rpe: format.number(set.rpe) })}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        );
      })}
    </div>
  );
}
