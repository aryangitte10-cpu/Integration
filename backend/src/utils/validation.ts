import { z } from 'zod';

export const emailSchema = z.string().email('Invalid email format');

export const addInviteeEmailSchema = z.object({
  email: emailSchema
});

export const removeInviteeEmailSchema = z.object({
  email: emailSchema
});

/**
 * WO-05: Contact form payload.
 * Trims strings and bounds them so a malicious or accidental large payload
 * cannot fill the outgoing SES message.
 */
export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be 100 characters or fewer')
    .refine((v) => !/[\r\n]/.test(v), 'Name must not contain line breaks'),
  email: z
    .string()
    .trim()
    .max(254, 'Email must be 254 characters or fewer')
    .email('Invalid email format'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(5000, 'Message must be 5000 characters or fewer'),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;