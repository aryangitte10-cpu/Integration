import { APIGatewayProxyHandler } from 'aws-lambda';
import { AlgoliaService } from '../../services/algolia.service';
import { formatResponse, formatError } from '../../utils/api';

/**
 * Initialize Algolia indexes and configuration
 * This function should be called during deployment or when setting up the application
 */
export const handler: APIGatewayProxyHandler = async () => {
  try {
    console.log('Initializing Algolia configuration...');
    
    // Initialize Algolia configuration
    const result = await AlgoliaService.init();
    
    console.log('Algolia initialization completed successfully');
    
    return formatResponse({
      success: true,
      message: 'Algolia initialization completed successfully',
      data: result
    });
  } catch (error) {
    console.error('Error initializing Algolia:', error);
    return formatError(error as Error);
  }
}; 