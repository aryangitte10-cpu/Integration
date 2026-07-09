import { APIGatewayProxyHandler } from 'aws-lambda';
import { prisma } from '../../services/prisma';
import { getCognitoUser } from '../../utils/auth';
import { formatResponse, formatError } from '../../utils/api';

/**
 * WO-03: POST /api/user/request-coach
 *
 * Any authenticated user can submit a coach application. Sets
 * `coachStatus = PENDING`. An admin later approves or rejects.
 * Idempotent: re-requesting while PENDING or APPROVED is a no-op.
 */
export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const caller = getCognitoUser(event);
    if (!caller) {
      return formatResponse({ success: false, error: 'Unauthorized', statusCode: 401 });
    }
    const user = await prisma.user.findUnique({
      where: { id: caller.userId },
      select: { id: true, coachStatus: true, isCoach: true },
    });
    if (!user) {
      return formatResponse({ success: false, error: 'User not found', statusCode: 404 });
    }
    if (user.isCoach || user.coachStatus === 'APPROVED') {
      return formatResponse({ success: true, data: { coachStatus: 'APPROVED' } });
    }
    if (user.coachStatus === 'PENDING') {
      return formatResponse({ success: true, data: { coachStatus: 'PENDING' } });
    }
    if (user.coachStatus === 'SUSPENDED') {
      return formatResponse({
        success: false,
        error: 'Your coach account is suspended; contact an admin to reinstate it.',
        statusCode: 409,
      });
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { coachStatus: 'PENDING' },
      select: { id: true, coachStatus: true },
    });
    return formatResponse({ success: true, data: updated });
  } catch (error) {
    return formatError(error as Error);
  }
};
