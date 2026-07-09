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
      });
    }

    const eventData = await EventService.getEventById(eventId);
    if (!eventData) {
      return formatResponse({
        success: false,
        error: 'Event not found',
      });
    }

    return formatResponse({
      success: true,
      data: eventData,
    });
  } catch (error) {
    return formatError(error as Error);
  }
}; 