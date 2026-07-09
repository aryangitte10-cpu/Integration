import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError } from '../../utils/api';
import { getCognitoUser } from '../../utils/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Authenticate user
    const user = getCognitoUser(event);
    if (!user) {
      return formatResponse({
        success: false,
        error: 'Unauthorized',
      });
    }

    const eventId = event.pathParameters?.eventId;
    if (!eventId) {
      return formatResponse({
        success: false,
        error: 'Event ID is required',
      });
    }

    const body = event.body ? JSON.parse(event.body) : {};
    const { timeSlotId } = body;

    if (!timeSlotId) {
      return formatResponse({
        success: false,
        error: 'Time slot ID is required',
      });
    }

    await EventService.unregisterFromEvent(
      eventId,
      timeSlotId,
      user.userId
    );

    return formatResponse({
      success: true,
      message: 'Successfully unregistered from event',
    });
  } catch (error) {
    return formatError(error as Error);
  }
}; 