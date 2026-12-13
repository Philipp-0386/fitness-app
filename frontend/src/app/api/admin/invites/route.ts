import { NextRequest, NextResponse } from 'next/server';

import { forwardToBackend } from '@/shared/api/forward-to-backend';

/**
 * Creates an invite. The backend refuses non-admins with 403.
 */
export async function POST(request: NextRequest) {
  const result = await forwardToBackend(request, '/backend/admin/invites', 'POST');
  if ('error' in result) return result.error;

  return NextResponse.json(await result.response.json(), {
    status: result.response.status,
  });
}
