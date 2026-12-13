import { ChevronDown } from 'lucide-react';
import { getNow, getTranslations } from 'next-intl/server';

import { cn } from '@/shared/lib/utils';
import { listRowClass } from '@/shared/ui/list';
import { Invite } from '../types/api.types';
import NewInviteSheet from './NewInviteSheet';
import ShareInviteButton from './ShareInviteButton';

type Props = {
  invites: Invite[];
};

/**
 * Admin-only list of all invites, newest first and collapsed by default. Rendered on the server,
 * so the time left is computed once per request.
 */
export default async function InviteSection({ invites }: Props) {
  const t = await getTranslations('invites');
  const now = await getNow();

  return (
    <section aria-labelledby="invites-title" className="mx-4 mt-8">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="invites-title" className="text-title">
          {t('title')}
        </h2>
        <NewInviteSheet />
      </div>

      {invites.length === 0 ? (
        <p className="rounded-card bg-surface p-4 text-meta text-text-secondary">
          {t('empty')}
        </p>
      ) : (
        <details className="group overflow-hidden rounded-card bg-surface">
          <summary
            className={cn(
              listRowClass,
              'cursor-pointer list-none [&::-webkit-details-marker]:hidden',
            )}
          >
            <span className="min-w-0 flex-1 font-semibold">{t('all')}</span>
            <span className="text-meta text-text-secondary tabular-nums">
              {invites.length}
            </span>
            <ChevronDown
              className="size-5 shrink-0 text-text-tertiary group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="divide-y divide-border-subtle border-t border-border-subtle">
            {invites.map((invite) => {
              const msLeft = Date.parse(invite.expiresAt) - now.getTime();
              const status =
                invite.status === 'USED_UP'
                  ? t('usedUp')
                  : invite.status === 'EXPIRED'
                    ? t('expired')
                    : msLeft >= 86_400_000
                      ? t('daysLeft', { days: Math.round(msLeft / 86_400_000) })
                      : t('hoursLeft', {
                          hours: Math.max(1, Math.ceil(msLeft / 3_600_000)),
                        });

              return (
                <li key={invite.id} className="px-4 py-3">
                  <div className="flex min-h-9 items-center gap-3">
                    <span className="min-w-0 flex-1 truncate font-semibold">
                      {invite.label ?? t('noLabel')}
                    </span>
                    <span className="text-meta text-text-secondary tabular-nums">
                      {invite.uses.length}/{invite.maxUses}
                    </span>
                    {invite.status === 'OPEN' && <ShareInviteButton code={invite.code} />}
                  </div>
                  <p className="flex gap-3 text-meta text-text-secondary">
                    <span className="tracking-wider tabular-nums">
                      {invite.code.slice(0, 4)}-{invite.code.slice(4)}
                    </span>
                    <span>{status}</span>
                  </p>
                  {invite.uses.length > 0 && (
                    <p className="mt-0.5 text-meta wrap-break-word text-text-tertiary">
                      {invite.uses
                        .map((use) => use.username ?? t('deletedAccount'))
                        .join(', ')}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </section>
  );
}
