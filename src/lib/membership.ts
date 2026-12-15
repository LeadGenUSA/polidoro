import { z } from 'zod';

export const membershipFields = [
  ['customer_name', 'Customer name', 'text'],
  ['email', 'Email', 'email'],
  ['phone', 'Phone', 'text'],
  ['service_address', 'Service address', 'text'],
  ['equipment_model', 'Navien model', 'text'],
  ['serial_number', 'Serial number', 'text'],
  ['start_date', 'Start date', 'date'],
  ['renewal_date', 'Renewal date', 'date'],
  ['amount_paid', 'Amount paid ($)', 'number'],
  ['payment_method', 'Payment method', 'text'],
  ['notes', 'Staff notes', 'textarea'],
] as const;
export type MembershipField = typeof membershipFields[number][0];
export type MembershipForm = Record<MembershipField, string>;
export const emptyMembership = Object.fromEntries(membershipFields.map(([key]) => [key, ''])) as MembershipForm;
export function membershipPayload(form: MembershipForm) {
  const schema = z.object({
    customer_name: z.string().trim().min(1, 'Enter a customer name.'),
    email: z.union([z.literal(''), z.string().email('Enter a valid email address.')]),
    amount_paid: z.union([z.literal(''), z.coerce.number().finite().nonnegative('Amount paid cannot be negative.')]),
  });
  const validated = schema.parse({ ...form, email: form.email.trim() });
  return {
    ...Object.fromEntries(membershipFields.map(([key]) => [key, form[key].trim() || null])),
    customer_name: validated.customer_name,
    email: validated.email || null,
    amount_paid: validated.amount_paid === '' ? null : Number(validated.amount_paid),
  };
}
export function membershipSearch(value: string) {
  return value.replace(/[,%()_*\\]/g, ' ').trim();
}
