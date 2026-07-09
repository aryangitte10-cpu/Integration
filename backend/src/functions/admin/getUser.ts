import { APIGatewayProxyHandler } from 'aws-lambda';
import { AdminService } from '../../services/admin.service';
import { requireAdmin } from '../../utils/adminAuth';
import { formatResponse, formatError } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const gate = await requireAdmin(event);
    if (!gate.ok) return gate.response;
    const userId = event.pathParameters?.userId;
    if (!userId) return formatResponse({ success: false, error: 'userId is required', statusCode: 400 });
    const data = await AdminService.getUserDetail(userId);
    if (!data) return formatResponse({ success: false, error: 'User not found', statusCode: 404 });
    return formatResponse({ success: true, data });
  } catch (error) {
    return formatError(error as Error);
  }
};
