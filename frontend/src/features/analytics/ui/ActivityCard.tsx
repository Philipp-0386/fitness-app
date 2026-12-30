import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { WorkoutActivity } from '../types/api.types';
import ActivityGrid from './ActivityGrid';

type ActivityCardProps = {
  activity: WorkoutActivity;
};

export default function ActivityCard({ activity }: ActivityCardProps) {
  const t = useTranslations('userHome.activity');
  const tNav = useTranslations('nav');

  return (
    <section className="mt-6" aria-labelledby="activity-title">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="activity-title" className="text-title">
          {t('title')}
        </h2>
        <Link
          href="/progress"
          className="-mr-2 flex min-h-tap items-center gap-0.5 pl-2 font-semibold text-text-secondary hover:text-text-primary"
        >
          {tNav('progress')}
          <ChevronRight className="size-6" aria-hidden="true" />
        </Link>
      </div>
      <div className="rounded-card bg-surface p-4">
        <p className="sr-only">{t('summary', { count: activity.days.length })}</p>
        <ActivityGrid
          start={Date.parse(activity.from)}
          weeks={4}
          today={activity.today}
          days={activity.days}
          origin="from=today"
        />
      </div>
    </section>
  );
}
