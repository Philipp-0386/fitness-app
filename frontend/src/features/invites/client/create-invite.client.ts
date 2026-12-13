import { CreateInvitePayload, Invite } from '../types/api.types';
import { toApiError } from '@/shared/api/errors/to-api-error';

export async function createInvite(payload: CreateInvitePayload): Promise<Invite> {
  const response = await fetch('/api/admin/invites', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await toApiError(response);
  }

  return response.json();
}
