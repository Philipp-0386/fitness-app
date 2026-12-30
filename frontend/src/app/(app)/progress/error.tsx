'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/shared/ui/button';

type Props = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function ProgressError({ error, retry }: Props) {
  const t = useTranslations('progress');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');

  return (
    <div className="mx-auto flex w-full max-w-app flex-1 flex-col pb-8 lg:max-w-[560px]">
      <header className="flex min-h-tap items-center px-4 pt-4">
        <h1 className="text-display">{t('title')}</h1>
      </header>

      <div className="px-4 pt-3">
        <section role="alert" className="rounded-card bg-surface px-4 pt-5 pb-4">
          <h2 className="text-title">{t('loadError')}</h2>
          <p className="mt-1 text-text-secondary">{tErrors('unexpected')}</p>
          {error.digest && (
            <p className="mt-1 text-meta text-text-tertiary">
              {tCommon('reference', { digest: error.digest })}
            </p>
          )}
        </section>
        <Button
          className="mt-4"
          type="button"
          variant="primary"
          size="lg"
          onClick={retry}
        >
          {tCommon('tryAgain')}
        </Button>
      </div>
    </div>
  );
}
