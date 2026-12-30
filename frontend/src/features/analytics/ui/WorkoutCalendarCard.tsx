import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import { Button } from '@/shared/ui/button';
import type { WorkoutCalendar } from '../types/api.types';
import ActivityGrid from './ActivityGrid';

const DAY = 86_400_000;

type WorkoutCalendarCardProps = {
  calendar: WorkoutCalendar;
};

export default function WorkoutCalendarCard({ calendar }: WorkoutCalendarCardProps) {
  const t = useTranslations('progress.calendar');
  const format = useFormatter();

  //everything is counted in UTC, see ActivityGrid
  const first = new Date(`${calendar.month}-01`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  const previous = new Date(Date.UTC(year, monthIndex - 1)).toISOString().slice(0, 7);
  const next = new Date(Date.UTC(year, monthIndex + 1)).toISOString().slice(0, 7);

  //always 6 weeks, so the card keeps its height while paging
  const start = first.getTime() - ((first.getUTCDay() + 6) % 7) * DAY;

  return (
    <section className="mt-6" aria-labelledby="calendar-title">
      <div className="mb-3 flex items-center justify-between">
        <Button asChild variant="text" size="icon">
          <Link
            href={`/progress?month=${previous}`}
            replace
            scroll={false}
            aria-label={t('previousMonth')}
          >
            <ChevronLeft aria-hidden="true" />
          </Link>
        </Button>
        <h2 id="calendar-title" className="text-title" aria-live="polite">
          {format.dateTime(first, { month: 'long', year: 'numeric', timeZone: 'UTC' })}
        </h2>
        {calendar.month < calendar.today.slice(0, 7) ? (
          <Button asChild variant="text" size="icon">
            <Link
              href={`/progress?month=${next}`}
              replace
              scroll={false}
              aria-label={t('nextMonth')}
            >
              <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button variant="text" size="icon" disabled aria-label={t('nextMonth')}>
            <ChevronRight aria-hidden="true" />
          </Button>
        )}
      </div>
      <div className="rounded-card bg-surface p-4">
        <p className="sr-only">{t('summary', { count: calendar.days.length })}</p>
        <ActivityGrid
          start={start}
          weeks={6}
          today={calendar.today}
          days={calendar.days}
          month={calendar.month}
          origin={`from=progress&month=${calendar.month}`}
        />
      </div>
    </section>
  );
}
