import { APIGatewayProxyHandler } from 'aws-lambda';
import { AdminService } from '../../services/admin.service';
import { requireAdmin } from '../../utils/adminAuth';
import { formatResponse, formatError } from '../../utils/api';

type Action = 'hide' | 'unhide' | 'archive';

/**
 * WO-03: event moderation dispatched by URL suffix. One file, three routes,
 * three Lambdas — each pins its transition via the `EVENT_ACTION` env var so
 * serverless.yml stays declarative and the code path is single-sourced.
 * Events are NEVER deleted — visibility is the only lever.
 */
export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const gate = await requireAdmin(event);
    if (!gate.ok) return gate.response;
    const eventId = event.pathParameters?.eventId;
    if (!eventId)
      return formatResponse({ success: false, error: 'eventId is required', statusCode: 400 });

    const action = process.env.EVENT_ACTION as Action;
    let visibility: 'VISIBLE' | 'HIDDEN' | 'ARCHIVED';
    switch (action) {
      case 'hide':
        visibility = 'HIDDEN';
        break;
      case 'unhide':
        visibility = 'VISIBLE';
        break;
      case 'archive':
        visibility = 'ARCHIVED';
        break;
      default:
        return formatResponse({
          success: false,
          error: `Unknown EVENT_ACTION: ${action}`,
          statusCode: 500,
        });
    }
    const data = await AdminService.setEventVisibility(eventId, visibility);
    return formatResponse({ success: true, data });
  } catch (error) {
    return formatError(error as Error);
  }
};
