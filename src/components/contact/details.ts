export const DETAILS = [
  { label: 'Head Office', value: '456 Wellness Avenue, Suite 210, New York' },
  { label: 'Email Address', value: 'Rafzo20@info.com', href: 'mailto:Rafzo20@info.com' },
  { label: 'Phone Number', value: '+880 17 2580 7568', href: 'tel:+8801725807568' },
];

export const EMPTY_LETTER = { firstName: '', lastName: '', email: '', phone: '', subject: '', message: '' };
export type Letter = typeof EMPTY_LETTER;

/** Longest text per field, for the form and for the database. */
export const LETTER_LIMITS: Record<keyof Letter, number> = {
  firstName: 80,
  lastName: 80,
  email: 254,
  phone: 40,
  subject: 200,
  message: 5000,
};
