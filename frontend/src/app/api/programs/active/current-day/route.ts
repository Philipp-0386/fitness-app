import { NextRequest, NextResponse } from 'next/server';

import { forwardToBackend } from '@/shared/api/forward-to-backend';

/**
 * Sets the day the active program of the current user continues at.
 */
export async function PUT(request: NextRequest) {
  const result = await forwardToBackend(
    request,
    '/backend/programs/active/current-day',
    'PUT',
  );
  if ('error' in result) return result.error;

  return NextResponse.json(await result.response.json());
}
