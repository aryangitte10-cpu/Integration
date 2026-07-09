import { TipTapService } from './tiptap.service';

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | any; // Can be plain text or TipTap JSON
  location: string;
  startTime: Date;
  endTime: Date;
  organizer: {
    name: string;
    email: string;
  };
  attendees: Array<{
    email: string;
    name?: string;
  }>;
}

export class CalendarService {
  /**
   * Ensure proper CRLF line endings for ICS content
   */
  private static ensureCRLF(content: string): string {
    return content.replace(/\r?\n/g, '\r\n');
  }

  /**
   * Generate an iCal (.ics) file content for a calendar event
   */
  static generateICal(event: CalendarEvent): string {
    const now = new Date();
    const uid = `${event.id}@impactboard.com`;
    
    // Format dates to iCal format (YYYYMMDDTHHMMSSZ)
    const formatDate = (date: Date): string => {
      return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    };

    const startTime = formatDate(event.startTime);
    const endTime = formatDate(event.endTime);
    const timestamp = formatDate(now);

    // Escape special characters in text fields
    const escapeText = (text: string): string => {
      return text
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '');
    };

    // Generate attendee list with proper format
    const attendees = event.attendees
      .map(attendee => {
        const name = attendee.name ? `CN=${escapeText(attendee.name)};` : '';
        return `ATTENDEE;${name}ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${attendee.email}`;
      })
      .join('\r\n');

    // Create concise description for iCal (RFC compliant)
    // Include only event title and invite link to keep description short
    const eventUrl = `https://impactboard.com/events/${event.id}`;
    const descriptionText = `${event.title}\n\nView event details: ${eventUrl}`;

    const ical = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ImpactBoard//Event Calendar//EN',
      'METHOD:REQUEST',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${timestamp}`,
      `DTSTART:${startTime}`,
      `DTEND:${endTime}`,
      `SUMMARY:${escapeText(event.title)}`,
      `DESCRIPTION:${escapeText(descriptionText)}`,
      `LOCATION:${escapeText(event.location)}`,
      `ORGANIZER;CN=${escapeText(event.organizer.name)}:mailto:${event.organizer.email}`,
      attendees,
      'STATUS:CONFIRMED',
      'SEQUENCE:0',
      'TRANSP:OPAQUE',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n') + '\r\n';

    return this.ensureCRLF(ical);
  }

  /**
   * Generate a calendar invite email subject
   */
  static generateSubject(event: CalendarEvent): string {
    return `Calendar Invite: ${event.title}`;
  }

  /**
   * Generate HTML email content for calendar invite
   */
  static generateEmailHTML(event: CalendarEvent): string {
    const formatDateTime = (date: Date): string => {
      return date.toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short'
      });
    };

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Calendar Invite</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
          .event-details { background: #fff; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; }
          .event-title { font-size: 24px; font-weight: bold; color: #2c3e50; margin-bottom: 10px; }
          .event-meta { margin: 10px 0; }
          .event-meta strong { color: #495057; }
          .description { margin: 20px 0; padding: 15px; background: #f8f9fa; border-radius: 5px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef; font-size: 14px; color: #6c757d; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📅 Calendar Invitation</h1>
            <p>You've been invited to an event on ImpactBoard</p>
          </div>
          
          <div class="event-details">
            <div class="event-title">${event.title}</div>
            
            <div class="event-meta">
              <strong>📅 Date & Time:</strong><br>
              ${formatDateTime(event.startTime)} - ${formatDateTime(event.endTime)}
            </div>
            
            <div class="event-meta">
              <strong>📍 Location:</strong><br>
              ${event.location}
            </div>
            
            <div class="event-meta">
              <strong>👤 Organizer:</strong><br>
              ${event.organizer.name} (${event.organizer.email})
            </div>
            
            <div class="description">
              <strong>📝 Description:</strong><br>
              ${TipTapService.toHTML(event.description)}
            </div>
          </div>
          
          <div class="footer">
            <p>This invitation was sent from ImpactBoard. Please add this event to your calendar using the attached .ics file.</p>
            <p>If you have any questions, please contact the organizer directly.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate plain text email content for calendar invite
   */
  static generateEmailText(event: CalendarEvent): string {
    const formatDateTime = (date: Date): string => {
      return date.toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short'
      });
    };

    return `
Calendar Invitation

You've been invited to an event on ImpactBoard:

Event: ${event.title}
Date & Time: ${formatDateTime(event.startTime)} - ${formatDateTime(event.endTime)}
Location: ${event.location}
Organizer: ${event.organizer.name} (${event.organizer.email})

Description:
${TipTapService.toText(event.description)}

This invitation was sent from ImpactBoard. Please add this event to your calendar using the attached .ics file.

If you have any questions, please contact the organizer directly.
    `.trim();
  }
}
