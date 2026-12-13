'use client';

import { Share } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { useErrorMessage } from '@/shared/api/errors/use-error-message';
import { Button } from '@/shared/ui/button';

type Props = {
  code: string;
  className?: string;
};

/**
 * Opens the native share sheet with the sign-up link, or copies the link where there is none.
 */
export default function ShareInviteButton({ code, className }: Props) {
  const t = useTranslations('invites');
  const errorMessage = useErrorMessage();

  async function handleShare() {
    const url = `${window.location.origin}/signup?code=${code}`;

    if (navigator.share) {
      try {
        await navigator.share({ url });
        return;
      } catch (err) {
        // closing the share sheet rejects with AbortError, nothing to do then
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('copied'));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Button type="button" size="sm" className={className} onClick={handleShare}>
      <Share aria-hidden="true" />
      {t('share')}
    </Button>
  );
}
