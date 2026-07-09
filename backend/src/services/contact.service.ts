import { EmailService } from './email.service';
import { ContactFormInput } from '../utils/validation';

/**
 * WO-05 — Contact form service.
 *
 * Thin wrapper over EmailService that forwards a validated contact-form
 * submission to the configured GiveTastic team inbox. No database access;
 * no persistence (per WO-05 scope: "No database tables. No CMS.").
 */
export class ContactService {
  private emailService: EmailService;
  private teamEmail: string;
  private replyToFrom: string;

  constructor(region: string, fromEmail: string, teamEmail: string) {
    this.emailService = new EmailService(region, fromEmail);
    this.teamEmail = teamEmail;
    this.replyToFrom = fromEmail;
  }

  async submit(input: ContactFormInput): Promise<void> {
    const subject = `[Contact Form] Message from ${input.name}`;

    const textBody = [
      'New contact-form submission from the GiveTastic website.',
      '',
      `Name:    ${input.name}`,
      `Email:   ${input.email}`,
      '',
      'Message:',
      input.message,
      '',
      '--',
      `Sent via ${this.replyToFrom}`,
    ].join('\n');

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;">
        <h2 style="margin:0 0 12px;">New contact-form submission</h2>
        <p style="margin:0 0 16px;color:#555;">
          A visitor submitted the GiveTastic contact form.
        </p>
        <table style="border-collapse:collapse;margin-bottom:16px;">
          <tr>
            <td style="padding:4px 12px 4px 0;color:#555;">Name</td>
            <td style="padding:4px 0;"><strong>${escapeHtml(input.name)}</strong></td>
          </tr>
          <tr>
            <td style="padding:4px 12px 4px 0;color:#555;">Email</td>
            <td style="padding:4px 0;"><a href="mailto:${encodeURIComponent(input.email)}">${escapeHtml(input.email)}</a></td>
          </tr>
        </table>
        <div style="white-space:pre-wrap;border-left:3px solid #ddd;padding:8px 12px;color:#222;">${escapeHtml(input.message)}</div>
      </div>
    `.trim();

    await this.emailService.sendSimpleEmail({
      to: [this.teamEmail],
      subject,
      textBody,
      htmlBody,
    });
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
