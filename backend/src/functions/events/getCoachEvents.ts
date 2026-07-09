import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError, formatPaginatedResponse } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    // Get the user ID from the Cognito authorizer context
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return formatResponse({
        success: false,
        error: 'Unauthorized',
        statusCode: 401
      });
    }

    const page = parseInt(event.queryStringParameters?.page || '1');
    const limit = parseInt(event.queryStringParameters?.limit || '10');

    const { events, total } = await EventService.getEventsByCoach(userId, page, limit);

    return formatResponse(formatPaginatedResponse(events, page, limit, total));
  } catch (error) {
    return formatError(error as Error);
  }
}; 