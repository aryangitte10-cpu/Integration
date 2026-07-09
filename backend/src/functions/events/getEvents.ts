import { APIGatewayProxyHandler } from 'aws-lambda';
import { EventService } from '../../services/event.service';
import { formatResponse, formatError, formatPaginatedResponse } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const { featured, upcoming, popular } = event.queryStringParameters || {};
    const page = parseInt(event.queryStringParameters?.page || '1');
    const limit = parseInt(event.queryStringParameters?.limit || '10');

    const { events, total } = await EventService.getEvents({
      featured: featured === 'true',
      upcoming: upcoming === 'true',
      popular: popular === 'true',
      page,
      limit,
    });

    return formatResponse(formatPaginatedResponse(events, page, limit, total));
  } catch (error) {
    return formatError(error as Error);
  }
}; 