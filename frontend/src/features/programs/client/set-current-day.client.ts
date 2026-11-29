import { ActiveProgram } from '../types/api.types';
import { toApiError } from '@/shared/api/errors/to-api-error';

export async function setCurrentDay(dayId: number): Promise<ActiveProgram> {
  const response = await fetch('/api/programs/active/current-day', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ dayId }),
  });

  if (!response.ok) {
    throw await toApiError(response);
  }

  return response.json();
}
