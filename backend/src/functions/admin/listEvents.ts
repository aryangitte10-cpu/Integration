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
    const visibility = q.visibility as 'VISIBLE' | 'HIDDEN' | 'ARCHIVED' | undefined;
    const status = q.status;
    const { events, total } = await AdminService.listEvents({ page, limit, visibility, status });
    return formatResponse(formatPaginatedResponse(events, page, limit, total));
  } catch (error) {
    return formatError(error as Error);
  }
};
