import { Event, TimeSlot, EventRegistration, User, EventType } from '@prisma/client';

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

export interface Confirmation {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  description: string;
  price: number;
  registrationCount: number;
  invitees: string[];
  coach: {
    name: string;
    bio: string;
    image: string;
  };
}

export interface PaginatedResponse<T> extends APIResponse {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface EventSearchParams {
  location?: string;
  date?: string;
  time?: string;
  category?: string | EventType;
  eventTypes?: EventType[];
  page?: number;
  limit?: number;
}

export interface EventFilters {
  featured?: boolean;
  upcoming?: boolean;
  popular?: boolean;
  eventTypes?: EventType[];
  page?: number;
  limit?: number;
}

export interface EventWithDetails extends Event {
  timeSlots: TimeSlot[];
  registrations?: EventRegistration[];
  organizer: User;
}

export interface UserContext {
  userId: string;
  email: string;
} 