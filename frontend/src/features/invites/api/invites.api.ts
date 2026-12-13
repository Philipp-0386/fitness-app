import 'server-only';

import backendFetch from '@/shared/api/backend';
import { toApiError } from '@/shared/api/errors/to-api-error';
import { Invite } from '../types/api.types';

/**
 * Reads all invites, newest first. Admin only.
 * @throws ApiError with status 403 if the user is not an admin
 */
export async function fetchInvites(): Promise<Invite[]> {
  const response = await backendFetch('/backend/admin/invites');

  if (!response.ok) {
    throw await toApiError(response, 'INVITES_FETCH_FAILED');
  }

  return response.json();
}
