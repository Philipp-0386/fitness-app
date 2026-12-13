'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { CircleAlert, Plus } from 'lucide-react';

import { useErrorMessage } from '@/shared/api/errors/use-error-message';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Sheet } from '@/shared/ui/sheet';
import { createInvite } from '../client/create-invite.client';
import { Invite } from '../types/api.types';
import ShareInviteButton from './ShareInviteButton';

type Unit = 'days' | 'hours';

const units: Unit[] = ['days', 'hours'];

/**
 * "New Invite" button with its sheet. After creating, the sheet shows the link instead of
 * sharing on its own: Safari may refuse navigator.share once the tap has been awaited.
 */
export default function NewInviteSheet() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [label, setLabel] = useState('');
  const [uses, setUses] = useState('1');
  const [validFor, setValidFor] = useState('7');
  const [unit, setUnit] = useState<Unit>('days');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Invite | null>(null);
  const router = useRouter();
  const t = useTranslations('invites');
  const tCommon = useTranslations('common');
  const errorMessage = useErrorMessage();

  function open() {
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function handleClose() {
    setLabel('');
    setUses('1');
    setValidFor('7');
    setUnit('days');
    setError(null);
    setCreated(null);
  }

  function handleCancel(e: React.SyntheticEvent<HTMLDialogElement>) {
    if (isSaving) {
      e.preventDefault();
    }
  }

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSaving) return;
    setError(null);

    const maxUses = Number(uses);
    const validForValue = Number(validFor);
    if (
      !Number.isInteger(maxUses) ||
      maxUses < 1 ||
      !Number.isInteger(validForValue) ||
      validForValue < 1
    ) {
      setError(t('invalidNumber'));
      return;
    }

    setIsSaving(true);
    try {
      const invite = await createInvite({
        label: label.trim() || null,
        maxUses,
        validForHours: unit === 'days' ? validForValue * 24 : validForValue,
      });
      setCreated(invite);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Button type="button" size="sm" onClick={open}>
        <Plus aria-hidden="true" />
        {t('new')}
      </Button>

      <Sheet
        ref={dialogRef}
        onClose={handleClose}
        onCancel={handleCancel}
        aria-labelledby="new-invite-title"
      >
        {created ? (
          <div>
            <h2 id="new-invite-title" className="mb-4 text-title">
              {t('created')}
            </h2>
            <p className="text-display tracking-wider tabular-nums">
              {created.code.slice(0, 4)}-{created.code.slice(4)}
            </p>
            <p className="mt-2 mb-6 text-meta break-all text-text-secondary">
              {`${window.location.origin}/signup?code=${created.code}`}
            </p>
            <div className="flex flex-col gap-2">
              <ShareInviteButton code={created.code} className="min-h-tap w-full" />
              <Button type="button" className="w-full" onClick={close}>
                {t('done')}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h2 id="new-invite-title" className="mb-4 text-title">
              {t('new')}
            </h2>
            <div className="mb-4">
              <Label className="mb-1.5" htmlFor="invite-label">
                {t('label')}
              </Label>
              <Input
                id="invite-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                maxLength={64}
                autoComplete="off"
                aria-describedby="invite-label-hint"
              />
              <p id="invite-label-hint" className="mt-1.5 text-meta text-text-tertiary">
                {t('optional')}
              </p>
            </div>
            <div className="mb-4">
              <Label className="mb-1.5" htmlFor="invite-uses">
                {t('uses')}
              </Label>
              <Input
                id="invite-uses"
                type="number"
                inputMode="numeric"
                min={1}
                value={uses}
                onChange={(e) => setUses(e.target.value)}
              />
            </div>
            <div className="mb-4">
              <Label className="mb-1.5" htmlFor="invite-valid-for">
                {t('validFor')}
              </Label>
              <div className="flex items-center gap-2.5">
                <Input
                  id="invite-valid-for"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={validFor}
                  onChange={(e) => setValidFor(e.target.value)}
                />
                <div
                  role="radiogroup"
                  aria-label={t('unit')}
                  className="inline-grid shrink-0 grid-flow-col gap-1 rounded-card bg-bg p-1"
                >
                  {units.map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={unit === value}
                      onClick={() => setUnit(value)}
                      className={cn(
                        'min-h-9 rounded-field px-3.5 text-meta font-semibold',
                        unit === value
                          ? 'bg-surface-raised text-text-primary'
                          : 'text-text-tertiary hover:text-text-secondary',
                      )}
                    >
                      {t(value)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {error && (
              <div
                role="alert"
                className="mb-2 flex items-start gap-2.5 rounded-field bg-danger-subtle p-3 text-meta"
              >
                <CircleAlert className="size-5 shrink-0 text-danger" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <div className="mt-2 flex flex-col gap-2">
              <Button type="submit" variant="primary" size="lg" disabled={isSaving}>
                {isSaving ? t('submitting') : t('submit')}
              </Button>
              <Button
                type="button"
                className="w-full"
                disabled={isSaving}
                onClick={close}
              >
                {tCommon('cancel')}
              </Button>
            </div>
          </form>
        )}
      </Sheet>
    </>
  );
}
