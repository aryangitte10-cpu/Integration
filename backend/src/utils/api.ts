import { APIGatewayProxyResult } from 'aws-lambda';
import { APIResponse, PaginatedResponse } from '../types/api';

export const formatResponse = <T>(response: APIResponse<T>): APIGatewayProxyResult => {
  return {
    statusCode: response.statusCode || (response.success ? 200 : 400),
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Credentials': true,
    },
    body: JSON.stringify(response),
  };
};

export const formatError = (error: Error): APIGatewayProxyResult => {
  console.error('Error:', error);
  return formatResponse({
    success: false,
    error: error.message,
    statusCode: 500,
  });
};

export const formatPaginatedResponse = <T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): PaginatedResponse<T> => {
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      hasMore: page * limit < total,
    },
  };
};

export const getPaginationParams = (queryParams: Record<string, any>) => {
  const page = Math.max(1, parseInt(queryParams.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit as string) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}; 