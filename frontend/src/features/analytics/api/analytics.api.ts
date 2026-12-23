import 'server-only';

import backendFetch from '@/shared/api/backend';
import { toApiError } from '@/shared/api/errors/to-api-error';
import type { WorkoutActivity } from '../types/api.types';

export async function fetchWorkoutActivity(): Promise<WorkoutActivity> {
  const response = await backendFetch('/backend/analytics/activity');

  if (!response.ok) {
    throw await toApiError(response, 'WORKOUT_ACTIVITY_FETCH_FAILED');
  }

  return response.json();
}
