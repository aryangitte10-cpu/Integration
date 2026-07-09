import { APIGatewayProxyHandler } from 'aws-lambda';
import { AdminService } from '../../services/admin.service';
import { requireAdmin } from '../../utils/adminAuth';
import { formatResponse, formatError, formatPaginatedResponse } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const gate = await requireAdmin(event);
    if (!gate.ok) return gate.response;
    const page = parseInt(event.queryStringParameters?.page || '1');
    const limit = parseInt(event.queryStringParameters?.limit || '25');
    const { users, total } = await AdminService.listUsers(page, limit);
    return formatResponse(formatPaginatedResponse(users, page, limit, total));
  } catch (error) {
    return formatError(error as Error);
  }
};
