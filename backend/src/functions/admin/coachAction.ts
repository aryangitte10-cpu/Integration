import { APIGatewayProxyHandler } from 'aws-lambda';
import { AdminService } from '../../services/admin.service';
import { requireAdmin } from '../../utils/adminAuth';
import { formatResponse, formatError } from '../../utils/api';

type Action = 'approve' | 'reject' | 'suspend' | 'unsuspend';

/**
 * WO-03: coach lifecycle mutations dispatched by URL suffix.
 * Registered by serverless.yml as four separate Lambdas that share this file
 * but pin `ACTION` via the environment. This keeps one code path for the
 * transitions while giving each HTTP verb its own function/route.
 */
export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const gate = await requireAdmin(event);
    if (!gate.ok) return gate.response;
    const userId = event.pathParameters?.userId;
    if (!userId) return formatResponse({ success: false, error: 'userId is required', statusCode: 400 });

    const action = process.env.COACH_ACTION as Action;
    let data;
    switch (action) {
      case 'approve':
        data = await AdminService.approveCoach(userId);
        break;
      case 'reject':
        data = await AdminService.rejectCoach(userId);
        break;
      case 'suspend':
        data = await AdminService.suspendCoach(userId);
        break;
      case 'unsuspend':
        data = await AdminService.unsuspendCoach(userId);
        break;
      default:
        return formatResponse({
          success: false,
          error: `Unknown COACH_ACTION: ${action}`,
          statusCode: 500,
        });
    }
    return formatResponse({ success: true, data });
  } catch (error) {
    return formatError(error as Error);
  }
};
