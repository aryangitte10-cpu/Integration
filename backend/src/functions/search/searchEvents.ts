import { APIGatewayProxyHandler } from 'aws-lambda';
import { AlgoliaService } from '../../services/algolia.service';
import { formatResponse, formatError } from '../../utils/api';
import { EventType } from '@prisma/client';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const { 
      q = '', // search query
      location,
      category,
      eventType,
      startDate,
      endDate,
      minPrice,
      maxPrice
    } = event.queryStringParameters || {};

    // Handle multiple event types if provided as comma-separated values
    let eventTypes: EventType[] | undefined;
    
    if (eventType) {
      // If eventType is provided, use it (handles the new parameter)
      try {
        eventTypes = eventType.split(',').map(type => type.trim() as EventType);
      } catch (e) {
        console.warn('Invalid event type format:', eventType);
      }
    } else if (category) {
      // For backward compatibility, also check the category parameter
      try {
        eventTypes = [category as EventType];
      } catch (e) {
        console.warn('Invalid category format:', category);
      }
    }

    const searchResults = await AlgoliaService.search(q, {
      location,
      eventTypes,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined
    });

    return formatResponse({
      success: true,
      data: {
        hits: searchResults.hits,
        nbHits: searchResults.nbHits,
        page: searchResults.page,
        nbPages: searchResults.nbPages,
        processingTimeMS: searchResults.processingTimeMS
      }
    });
  } catch (error) {
    return formatError(error as Error);
  }
}; 