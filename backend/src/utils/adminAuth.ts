import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { prisma } from '../services/prisma';
import { formatResponse } from './api';
import { getCognitoUser } from './auth';

/**
 * WO-03: Admin authorization guard.
 *
 * Every /api/admin/* Lambda calls this at the top of its handler. It:
 *   1. Verifies the Cognito authorizer produced claims (`getCognitoUser`).
 *   2. Loads the corresponding `User` row from Postgres.
 *   3. Returns the row only when `isAdmin = true`.
 *
 * Otherwise returns a ready-to-return `APIGatewayProxyResult` (401/403) so
 * handlers can early-exit without duplicating response shape.
 *
 * Admins are assigned exclusively via direct DB update — there is no
 * self-service promotion endpoint.
 */
export async function requireAdmin(
  event: APIGatewayProxyEvent
): Promise<
  | { ok: true; adminUserId: string }
  | { ok: false; response: APIGatewayProxyResult }
> {
  const caller = getCognitoUser(event);
  if (!caller) {
    return {
      ok: false,
      response: formatResponse({ success: false, error: 'Unauthorized', statusCode: 401 }),
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: caller.userId },
    select: { id: true, isAdmin: true },
  });

  if (!user || !user.isAdmin) {
    return {
      ok: false,
      response: formatResponse({
        success: false,
        error: 'Forbidden: admin privileges required',
        statusCode: 403,
      }),
    };
  }

  return { ok: true, adminUserId: user.id };
}
