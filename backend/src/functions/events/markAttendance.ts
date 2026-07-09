import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError } from '../../utils/api';
import { getCognitoUser } from '../../utils/auth';
import { isCoach } from '../../utils/roles';

/**
 * PATCH /api/registrations/{registrationId}/attendance  (WO-02)
 *
 * Authorised callers:
 *   - the coach that owns the event containing this registration, OR
 *   - any user whose Cognito `custom:custom_role` claim equals `admin`.
 *
 * Body: { "status": "ATTENDED" | "NO_SHOW" }
 *
 * Idempotent: re-marking a registration with its current status is a no-op
 * (no duplicate attendance record, `attendedAt` preserved).
 */
export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const caller = getCognitoUser(event);
    if (!caller) {
      return formatResponse({ success: false, error: 'Unauthorized', statusCode: 401 });
    }

    const registrationId = event.pathParameters?.registrationId;
    if (!registrationId) {
      return formatResponse({
        success: false,
        error: 'Registration ID is required',
        statusCode: 400,
      });
    }

    const body = event.body ? JSON.parse(event.body) : {};
    const status: unknown = body.status;
    if (status !== 'ATTENDED' && status !== 'NO_SHOW') {
      return formatResponse({
        success: false,
        error: 'status must be one of: ATTENDED, NO_SHOW',
        statusCode: 400,
      });
    }

    const registration = await EventService.getRegistrationWithEventCoach(registrationId);
    if (!registration) {
      return formatResponse({
        success: false,
        error: 'Registration not found',
        statusCode: 404,
      });
    }

    const ownerCoachId = registration.timeSlot.event.coachId;
    const isAdmin = caller.role === 'admin';
    const isOwningCoach = isCoach(caller.role) && caller.userId === ownerCoachId;

    if (!isAdmin && !isOwningCoach) {
      return formatResponse({
        success: false,
        error: 'Forbidden: only the owning coach or an admin can mark attendance',
        statusCode: 403,
      });
    }

    const updated = await EventService.markAttendance(registrationId, status);
    return formatResponse({ success: true, data: updated });
  } catch (error) {
    console.error('markAttendance error:', error);
    if (error instanceof Error && error.message.includes('cancelled')) {
      return formatResponse({ success: false, error: error.message, statusCode: 409 });
    }
    return formatError(error as Error);
  }
};
