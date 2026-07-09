import { APIGatewayProxyHandler } from 'aws-lambda';
import { AdminService } from '../../services/admin.service';
import { requireAdmin } from '../../utils/adminAuth';
import { formatResponse, formatError } from '../../utils/api';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const gate = await requireAdmin(event);
    if (!gate.ok) return gate.response;
    const data = await AdminService.getDashboard();
    return formatResponse({ success: true, data });
  } catch (error) {
    return formatError(error as Error);
  }
};
