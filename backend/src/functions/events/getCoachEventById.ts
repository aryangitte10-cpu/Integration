import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const eventId = event.pathParameters?.eventId;
    if (!eventId) {
      return formatResponse({
        success: false,
        error: 'Event ID is required',
        statusCode: 400
      });
    }

    // Get the user ID from the Cognito authorizer context
    const coachId = event.requestContext.authorizer?.claims?.sub;
    if (!coachId) {
      return formatResponse({
        success: false,
        error: 'Unauthorized',
        statusCode: 401
      });
    }

    const eventData = await EventService.getCoachEventById(eventId, coachId);

    return formatResponse({
      success: true,
      data: eventData,
      statusCode: 200
    });
  } catch (error) {
    console.error('Error getting coach event:', error);

    if (error instanceof Error) {
      if (error.message === 'Event not found') {
        return formatResponse({
          success: false,
          error: error.message,
          statusCode: 404
        });
      }
      if (error.message.includes('Unauthorized')) {
        return formatResponse({
          success: false,
          error: error.message,
          statusCode: 403
        });
      }
    }

    return formatError(error as Error);
  }
};

