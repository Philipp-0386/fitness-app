import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';
import type { WorkoutActivity } from '../types/api.types';

const DAY = 86_400_000;

type ActivityCardProps = {
  activity: WorkoutActivity;
};

export default function ActivityCard({ activity }: ActivityCardProps) {
  const t = useTranslations('userHome.activity');
  const format = useFormatter();

  //"YYYY-MM-DD" parses as UTC midnight, so counting in UTC never shifts a day
  const start = Date.parse(activity.from);
  const workoutIds = new Map(activity.days.map((entry) => [entry.date, entry.workoutId]));
  const cells = Array.from({ length: 28 }, (_, index) => {
    const date = new Date(start + index * DAY);
    const day = date.toISOString().slice(0, 10);
    return { date, day, workoutId: workoutIds.get(day), future: day > activity.today };
  });

  return (
    <section className="mt-8" aria-labelledby="activity-title">
      <h2 id="activity-title" className="mb-3 text-title">
        {t('title')}
      </h2>
      <div className="rounded-card bg-surface p-4">
        <p className="sr-only">{t('summary', { count: activity.days.length })}</p>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.slice(0, 7).map(({ date, day }) => (
            <span
              key={`label-${day}`}
              aria-hidden="true"
              className="text-center text-meta text-text-tertiary"
            >
              {format.dateTime(date, { weekday: 'narrow', timeZone: 'UTC' })}
            </span>
          ))}
          {cells.map(({ date, day, workoutId, future }) => {
            const className = cn(
              'aspect-square rounded-md',
              workoutId
                ? 'relative bg-action before:absolute before:-inset-[3px] hover:bg-action-hover active:bg-action-pressed'
                : 'bg-surface-raised',
              future && 'invisible',
              day === activity.today &&
                'ring-2 ring-border-strong ring-offset-2 ring-offset-surface',
            );

            return workoutId ? (
              <Link
                key={day}
                href={`/history/${workoutId}?from=today`}
                aria-label={t('openWorkout', {
                  date: format.dateTime(date, {
                    day: 'numeric',
                    month: 'long',
                    timeZone: 'UTC',
                  }),
                })}
                className={className}
              />
            ) : (
              <span key={day} className={className} />
            );
          })}
        </div>
      </div>
    </section>
  );
}
