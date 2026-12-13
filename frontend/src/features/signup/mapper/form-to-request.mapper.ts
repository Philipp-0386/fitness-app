import type { Locale } from 'next-intl';

import { SignUpFormValues } from '../types/form.types';
import { SignUpPayload } from '../types/api.types';

export function mapFormToPayload(form: SignUpFormValues, locale: Locale): SignUpPayload {
  return {
    username: form.username.trim(),
    password: form.password,
    language: locale === 'de' ? 'DE' : 'EN',
    inviteCode: form.inviteCode.trim(),
  };
}
