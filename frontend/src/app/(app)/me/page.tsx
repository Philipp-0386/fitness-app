import Link from 'next/link';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';

import { LogoutButton } from '@/features/home';
import { InviteSection, fetchInvites } from '@/features/invites';
import {
  ChangePasswordDialog,
  DeleteAccountDialog,
  LogoutOthersButton,
  UnitSettings,
  UpdateAccountDialog,
  fetchMe,
  fetchSettings,
} from '@/features/user';
import { requireSession } from '@/shared/auth/session';
import { cn } from '@/shared/lib/utils';
import { GITHUB_URL } from '@/shared/site';
import { listClass, listRowClass } from '@/shared/ui/list';

export default async function MePage() {
  await requireSession();

  const [user, settings] = await Promise.all([fetchMe(), fetchSettings()]);
  // the role in an access token can lag up to 15 minutes behind the database; the page must
  // stay usable then, the section appears after the next refresh
  const invites = user.role === 'ADMIN' ? await fetchInvites().catch(() => null) : null;
  const t = await getTranslations('me');
  const tNav = await getTranslations('nav');
  const locale = await getLocale();
  const format = await getFormatter();
  const memberSince = format.dateTime(new Date(user.createdAt), {
    month: 'short',
    year: 'numeric',
  });

  return (
    <main className="mx-auto flex w-full max-w-app flex-1 flex-col pb-8">
      <header className="flex min-h-tap items-center px-4 pt-4">
        <h1 className="text-display">{t('title')}</h1>
      </header>

      <section
        aria-label={t('profile')}
        className="flex items-center gap-3.5 px-4 pt-3 pb-1"
      >
        <span
          aria-hidden="true"
          className="grid size-14 shrink-0 place-items-center rounded-full bg-surface-raised text-title"
        >
          {user.username[0].toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[1.0625rem] font-semibold">{user.username}</p>
          {user.email && (
            <p className="truncate text-meta text-text-tertiary">{user.email}</p>
          )}
          <p className="text-meta text-text-tertiary">
            {t('memberSince', { date: memberSince })}
          </p>
        </div>
      </section>

      <section aria-labelledby="login-title" className="mx-4 mt-6">
        <h2 id="login-title" className="mb-3 text-title">
          {t('loginDetails')}
        </h2>
        <ul className={listClass}>
          <li>
            <UpdateAccountDialog username={user.username} email={user.email} />
          </li>
          <li>
            <ChangePasswordDialog />
          </li>
        </ul>
      </section>

      <UnitSettings initialSettings={settings} />

      {invites && <InviteSection invites={invites} />}

      <nav aria-labelledby="info-title" className="mx-4 mt-8 lg:hidden">
        <h2 id="info-title" className="mb-3 text-title">
          {t('info')}
        </h2>
        <ul className={listClass}>
          <li>
            <Link href="/about" className={listRowClass}>
              <span className="min-w-0 flex-1 font-semibold">{tNav('about')}</span>
              <ChevronRight
                className="size-5 shrink-0 text-text-tertiary"
                aria-hidden="true"
              />
            </Link>
          </li>
          <li>
            <Link href="/datenschutz" className={listRowClass}>
              <span className="min-w-0 flex-1 font-semibold">{t('privacy')}</span>
              {locale !== 'de' && (
                <span className="text-meta text-text-secondary">
                  {t('privacyLanguage')}
                </span>
              )}
              <ChevronRight
                className="size-5 shrink-0 text-text-tertiary"
                aria-hidden="true"
              />
            </Link>
          </li>
          <li>
            <a
              href={GITHUB_URL}
              className={listRowClass}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="min-w-0 flex-1 font-semibold">
                GitHub<span className="sr-only"> {tNav('opensInNewTab')}</span>
              </span>
              <ExternalLink
                className="size-5 shrink-0 text-text-tertiary"
                aria-hidden="true"
              />
            </a>
          </li>
        </ul>
      </nav>

      <ul className={cn(listClass, 'mx-4 mt-8')}>
        <li>
          <LogoutButton />
        </li>
        <li>
          <LogoutOthersButton />
        </li>
      </ul>

      <section aria-labelledby="danger-title" className="mx-4 mt-8">
        <h2 id="danger-title" className="mb-3 text-title">
          {t('dangerZone')}
        </h2>
        <ul className={listClass}>
          <li>
            <DeleteAccountDialog />
          </li>
        </ul>
        <p className="mx-1 mt-2 text-meta text-text-tertiary">{t('dangerText')}</p>
      </section>
    </main>
  );
}
