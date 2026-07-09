import { APIGatewayProxyHandler } from 'aws-lambda';
import { AdminService } from '../../services/admin.service';
import { requireAdmin } from '../../utils/adminAuth';
import { formatResponse, formatError, formatPaginatedResponse } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const gate = await requireAdmin(event);
    if (!gate.ok) return gate.response;
    const q = event.queryStringParameters || {};
    const page = parseInt(q.page || '1');
    const limit = parseInt(q.limit || '25');
    const status = q.status as
      | 'NONE'
      | 'PENDING'
      | 'APPROVED'
      | 'REJECTED'
      | 'SUSPENDED'
      | undefined;
    const { coaches, total } = await AdminService.listCoaches({ page, limit, status });
    return formatResponse(formatPaginatedResponse(coaches, page, limit, total));
  } catch (error) {
    return formatError(error as Error);
  }
};
