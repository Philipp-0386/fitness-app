import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';

import { cn } from '@/shared/lib/utils';
import type { ActivityEntry } from '../types/api.types';

const DAY = 86_400_000;

type ActivityGridProps = {
  /** First day of the grid as UTC midnight in ms, a Monday. */
  start: number;
  weeks: number;
  today: string;
  days: ActivityEntry[];
  /** "YYYY-MM", days of other months keep their space but stay invisible. */
  month?: string;
  /** Query of the workout links, tells the workout where its back link leads. */
  origin: string;
};

//day tiles of the dashboard card and the month calendar, trained days link to their workout
export default function ActivityGrid({
  start,
  weeks,
  today,
  days,
  month = '',
  origin,
}: ActivityGridProps) {
  const t = useTranslations('activityGrid');
  const format = useFormatter();

  //"YYYY-MM-DD" parses as UTC midnight, so counting in UTC never shifts a day
  const workoutIds = new Map(days.map((entry) => [entry.date, entry.workoutId]));
  const cells = Array.from({ length: weeks * 7 }, (_, index) => {
    const date = new Date(start + index * DAY);
    const day = date.toISOString().slice(0, 10);
    return { date, day, workoutId: workoutIds.get(day) };
  });

  return (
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
      {cells.map(({ date, day, workoutId }) => {
        const className = cn(
          'flex aspect-square items-center justify-center rounded-md text-meta tabular-nums',
          workoutId
            ? 'relative bg-action font-semibold text-on-action before:absolute before:-inset-[3px] hover:bg-action-hover active:bg-action-pressed'
            : day > today
              ? 'text-text-disabled'
              : 'bg-surface-raised text-text-secondary',
          !day.startsWith(month) && 'invisible',
          day === today && 'ring-2 ring-border-strong ring-offset-2 ring-offset-surface',
        );

        return workoutId ? (
          <Link
            key={day}
            href={`/history/${workoutId}?${origin}`}
            aria-label={t('openWorkout', {
              date: format.dateTime(date, {
                day: 'numeric',
                month: 'long',
                timeZone: 'UTC',
              }),
            })}
            className={className}
          >
            {date.getUTCDate()}
          </Link>
        ) : (
          <span key={day} className={className}>
            {date.getUTCDate()}
          </span>
        );
      })}
    </div>
  );
}
