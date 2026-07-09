import { APIGatewayProxyHandler } from 'aws-lambda';
import { AdminService } from '../../services/admin.service';
import { requireAdmin } from '../../utils/adminAuth';
import { formatResponse, formatError } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const gate = await requireAdmin(event);
    if (!gate.ok) return gate.response;
    const eventId = event.pathParameters?.eventId;
    if (!eventId) return formatResponse({ success: false, error: 'eventId is required', statusCode: 400 });
    const data = await AdminService.getEventDetail(eventId);
    if (!data) return formatResponse({ success: false, error: 'Event not found', statusCode: 404 });
    return formatResponse({ success: true, data });
  } catch (error) {
    return formatError(error as Error);
  }
};
