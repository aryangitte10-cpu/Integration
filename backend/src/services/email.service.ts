import { SESClient, SendRawEmailCommand } from '@aws-sdk/client-ses';
import { CalendarService, CalendarEvent } from './calendar.service';

export interface EmailOptions {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  htmlBody?: string;
  textBody?: string;
  attachments?: Array<{
    filename: string;
    content: string;
    contentType: string;
  }>;
}

export class EmailService {
  private sesClient: SESClient;
  private fromEmail: string;

  constructor(region: string, fromEmail: string) {
    this.sesClient = new SESClient({ region });
    this.fromEmail = fromEmail;
  }

  /**
   * Send a calendar invite email with iCal attachment
   */
  async sendCalendarInvite(event: CalendarEvent, recipientEmails: string[]): Promise<void> {
    const icalContent = CalendarService.generateICal(event);
    const subject = CalendarService.generateSubject(event);
    const htmlBody = CalendarService.generateEmailHTML(event);
    const textBody = CalendarService.generateEmailText(event);

    const emailOptions: EmailOptions = {
      to: recipientEmails,
      subject,
      htmlBody,
      textBody,
      attachments: [
        {
          filename: `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}.ics`,
          content: icalContent,
          contentType: 'text/calendar; method=REQUEST; charset="UTF-8"'
        }
      ]
    };

    await this.sendRawEmail(emailOptions);
  }

  /**
   * Send a raw email with attachments using SES
   */
  private async sendRawEmail(options: EmailOptions): Promise<void> {
    const mainBoundary = `----=_Part_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const altBoundary = `----=_Part_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Build email headers
    const headers = [
      `From: ${this.fromEmail}`,
      `To: ${options.to.join(', ')}`,
      `Subject: ${options.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/mixed; boundary="${mainBoundary}"`
    ];

    if (options.cc && options.cc.length > 0) {
      headers.push(`Cc: ${options.cc.join(', ')}`);
    }

    if (options.bcc && options.bcc.length > 0) {
      headers.push(`Bcc: ${options.bcc.join(', ')}`);
    }

    // Build email body
    let body = headers.join('\r\n') + '\r\n\r\n';

    // Add multipart/alternative section for text and HTML content
    if (options.textBody || options.htmlBody) {
      body += `--${mainBoundary}\r\n`;
      body += `Content-Type: multipart/alternative; boundary="${altBoundary}"\r\n\r\n`;

      // Add text/plain part
      if (options.textBody) {
        body += `--${altBoundary}\r\n`;
        body += `Content-Type: text/plain; charset=utf-8\r\n`;
        body += `Content-Transfer-Encoding: 7bit\r\n\r\n`;
        body += options.textBody + '\r\n\r\n';
      }

      // Add text/html part
      if (options.htmlBody) {
        body += `--${altBoundary}\r\n`;
        body += `Content-Type: text/html; charset=utf-8\r\n`;
        body += `Content-Transfer-Encoding: 7bit\r\n\r\n`;
        body += options.htmlBody + '\r\n\r\n';
      }

      // Close alternative boundary
      body += `--${altBoundary}--\r\n\r\n`;
    }

    // Add attachments
    if (options.attachments) {
      for (const attachment of options.attachments) {
        body += `--${mainBoundary}\r\n`;
        body += `Content-Type: ${attachment.contentType}\r\n`;
        body += `Content-Disposition: attachment; filename="${attachment.filename}"\r\n`;
        body += `Content-Transfer-Encoding: base64\r\n\r\n`;
        
        // Convert content to base64, ensuring CRLF sequences are preserved
        const base64Content = Buffer.from(attachment.content, 'utf8').toString('base64');
        // Split base64 content into lines of 76 characters (RFC 2045)
        const lines = base64Content.match(/.{1,76}/g) || [];
        body += lines.join('\r\n') + '\r\n\r\n';
      }
    }

    // Close main boundary
    body += `--${mainBoundary}--\r\n`;

    // Prepare recipients list
    const recipients = [...options.to];
    if (options.cc) recipients.push(...options.cc);
    if (options.bcc) recipients.push(...options.bcc);

    const command = new SendRawEmailCommand({
      Source: this.fromEmail,
      Destinations: recipients,
      RawMessage: {
        Data: Buffer.from(body, 'utf8')
      }
    });

    try {
      await this.sesClient.send(command);
      console.log(`Email sent successfully to: ${recipients.join(', ')}`);
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error(`Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send a simple email without attachments
   */
  async sendSimpleEmail(options: Omit<EmailOptions, 'attachments'>): Promise<void> {
    await this.sendRawEmail(options);
  }
}
