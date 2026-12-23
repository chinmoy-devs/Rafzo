export interface Faq {
  question: string;
  answer: string;
}

/** Shown until the database has its own. Every answer repeats what the shop already says on its other pages. */
export const STARTER_FAQS: Faq[] = [
  {
    question: 'How long does delivery take?',
    answer: 'Standard Delivery is free and takes 3 to 5 business days. Express Priority costs $15 and takes 1 to 2 business days. You pick one at the checkout.',
  },
  {
    question: 'How can I follow my order?',
    answer: 'Open Track Order in the menu and enter your order number with the email or phone number you ordered with. You see each step from packing to delivery.',
  },
  {
    question: 'Which payment methods can I choose?',
    answer: 'Credit card, PayPal, Apple Pay and cash on delivery. You choose one on the checkout page.',
  },
  {
    question: 'Can I send a product back?',
    answer: 'Yes, within 30 days. Write to us with the form above and mention your order number, and we tell you the next step.',
  },
  {
    question: 'Is there a warranty?',
    answer: 'Every product comes with a 1-year official warranty.',
  },
  {
    question: 'How do I use a coupon?',
    answer: 'Enter the code in the cart or at the checkout. The discount comes off before tax, and one code works per order.',
  },
];
