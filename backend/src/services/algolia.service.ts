import { algoliasearch } from "algoliasearch";
import { EventType } from "@prisma/client";

// Define the search results interface to match Algolia's response structure
interface AlgoliaSearchResponse {
  hits: any[];
  nbHits: number;
  page: number;
  nbPages: number;
  processingTimeMS: number;
  [key: string]: any;
}

const client = algoliasearch(
  process.env.ALGOLIA_APP_ID || '',
  process.env.ALGOLIA_ADMIN_API_KEY || ''
);

const EVENTS_INDEX_NAME = 'events';

export class AlgoliaService {
  // Initialize Algolia configuration - call this at application startup
  static async init() {
    // Configure Algolia index settings for events
    await this.configureIndexSettings();
    
    console.log('Algolia initialization complete');
    return { success: true };
  }

  static async indexEvent(event: {
    id: string;
    title: string;
    description: string;
    location: string;
    eventTypes: EventType[] | string[];
    pricePerSeat: number;
    coverImage?: string;
    galleryImages: string[];
    timeSlots: Array<{
      id: string;
      startTime: Date;
      endTime: Date;
      totalSeats: number;
      availableSeats: number;
      isAvailable: boolean;
    }>;
    coachName: string;
  }) {
    const algoliaObject = {
      objectID: event.id,
      ...event,
      // Format dates for Algolia
      timeSlots: event.timeSlots.map(slot => ({
        ...slot,
        startTime: slot.startTime.getTime(),
        endTime: slot.endTime.getTime()
      })),
      // Ensure eventTypes is properly indexed
      eventTypes: event.eventTypes
    };

    const { taskID } = await client.saveObject({
      indexName: EVENTS_INDEX_NAME,
      body: algoliaObject
    });
    
    // Wait for indexing to complete
    await client.waitForTask({
      indexName: EVENTS_INDEX_NAME,
      taskID
    });
  }

  // Configure Algolia index settings for proper searching and filtering
  static async configureIndexSettings() {
    const settings = {
      searchableAttributes: [
        'title',
        'description',
        'location',
        'eventTypes',
        'coachName'
      ],
      attributesForFaceting: [
        'eventTypes',
        'location',
        'pricePerSeat',
        'coachName',
        'searchable(eventTypes)'
      ],
      customRanking: [
        'desc(timeSlots.startTime)',
        'desc(createdAt)'
      ],
      // Add support for filtering by event type
      unretrievableAttributes: [],
      // Add support for distinct results by event ID
      distinct: true,
      // Highlight and snippet configuration
      attributesToHighlight: [
        'title',
        'description',
        'location',
        'eventTypes',
        'coachName'
      ],
      highlightPreTag: '<strong>',
      highlightPostTag: '</strong>'
    };
    
    const { taskID } = await client.setSettings({
      indexName: EVENTS_INDEX_NAME,
      indexSettings: settings
    });
    
    // Wait for settings to be applied
    await client.waitForTask({
      indexName: EVENTS_INDEX_NAME,
      taskID
    });
    
    return { success: true, message: 'Algolia index settings configured' };
  }

  static async search(query: string, filters?: {
    location?: string;
    eventTypes?: EventType[] | string[];
    startDate?: Date;
    endDate?: Date;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<AlgoliaSearchResponse> {
    const filterStrings: string[] = [];
    
    if (filters?.location) {
      filterStrings.push(`location:"${filters.location}"`);
    }
    
    if (filters?.eventTypes?.length) {
      filterStrings.push(`eventTypes:("${filters.eventTypes.join('" OR "')}")`);
    }
    
    if (filters?.startDate) {
      filterStrings.push(`timeSlots.startTime >= ${filters.startDate.getTime()}`);
    }
    
    if (filters?.endDate) {
      filterStrings.push(`timeSlots.endTime <= ${filters.endDate.getTime()}`);
    }
    
    if (filters?.minPrice !== undefined) {
      filterStrings.push(`pricePerSeat >= ${filters.minPrice}`);
    }
    
    if (filters?.maxPrice !== undefined) {
      filterStrings.push(`pricePerSeat <= ${filters.maxPrice}`);
    }

    const searchParams: any = {
      attributesToRetrieve: [
        'id',
        'title',
        'description',
        'location',
        'eventTypes',
        'pricePerSeat',
        'coverImage',
        'galleryImages',
        'timeSlots',
        'coachName'
      ],
      attributesToHighlight: [
        'title',
        'description',
        'location',
        'eventTypes',
        'coachName'
      ]
    };

    if (filterStrings.length > 0) {
      searchParams.filters = filterStrings.join(' AND ');
    }

    const { results } = await client.search({
      requests: [
        {
          indexName: EVENTS_INDEX_NAME,
          query,
          params: searchParams
        }
      ]
    });
    
    // Ensure we're returning a properly typed response
    const searchResponse = results[0] || {
      hits: [],
      nbHits: 0,
      page: 0,
      nbPages: 0,
      processingTimeMS: 0
    };
    
    return searchResponse as AlgoliaSearchResponse;
  }

  static async deleteEvent(eventId: string) {
    const { taskID } = await client.deleteObject({
      indexName: EVENTS_INDEX_NAME,
      objectID: eventId
    });
    
    await client.waitForTask({
      indexName: EVENTS_INDEX_NAME,
      taskID
    });
  }
} 