/**
 * House rules and booking policies.
 *
 * Source: the client's written answers, 6 Dec 2026, closing Agreement §III.8.
 * Transcribed as supplied. These are the terms a guest is held to, so the
 * wording is tightened for reading but never softened, and no rule is added,
 * merged or inferred here. Where the client left something open - "although
 * schedules may vary" on quiet hours, "unless otherwise specified by
 * management" on corkage - that hedge is kept, because dropping it would
 * promise more than the resort did.
 *
 * Two different ₱1,000 charges arrived in the same answer and are deliberately
 * kept apart: the early-arrival/late-departure fee, which is spent, and the
 * incidental deposit, which is returned.
 *
 * PENDING: the client has not stated a quiet-hours exception policy, a smoking
 * policy, or a parking policy. None is invented below.
 */

export interface PolicySection {
  /** Stable anchor, used for the in-page links. */
  slug: string;
  title: string;
  /** Optional opening line before the list. */
  lead?: string;
  items: string[];
}

export const policiesUpdated = '6 December 2026';

export const policies: PolicySection[] = [
  {
    slug: 'arrival',
    title: 'Arrival and departure',
    items: [
      'Check-in from 2:00 PM. Check-out by 12:00 noon.',
      'Guests must present a valid ID on check-in.',
      'Early check-in and late check-out depend on availability and carry a ₱1,000 fee.',
      'Any unpaid balance on the room is settled at check-in.',
      'A refundable ₱1,000 incidental deposit is taken on arrival. It is returned at check-out once the room has been inspected, provided there is no damage, nothing missing and no outstanding charges.',
    ],
  },
  {
    slug: 'cancellation',
    title: 'Cancellation and refunds',
    lead: 'Tell us as early as you can if you need to cancel. Cancellations must come through the resort’s official contact channels.',
    items: [
      'Cancelling 3 or more days before arrival: full refund of what you have paid.',
      'Cancelling 1 to 2 days before arrival: no refund.',
      'Cancelling on the day of arrival: no refund.',
      'Not arriving without telling us is treated as a no-show, and is non-refundable.',
      'Approved refunds are processed within 7 to 14 business days, returned by the original payment method wherever possible.',
      'In severe weather, a natural disaster, government restrictions or anything else outside the resort’s control, management may offer rebooking or a refund depending on the situation.',
    ],
  },
  {
    slug: 'changes',
    title: 'Changing a booking',
    items: [
      'Changes to your dates depend on rooms being available.',
      'Ask at least 3 days before your arrival date.',
      'Changing the rate, the dates or the number of guests may cost more.',
    ],
  },
  {
    slug: 'children',
    title: 'Children and extra guests',
    items: [
      'Children must be declared and included in the booking.',
      'How many children a room takes depends on that room’s occupancy.',
      'Children aged 0 to 5 stay free when they share existing bedding with a parent, within the room’s capacity.',
      'Children aged 6 to 12 may be charged ₱250 per child per night.',
      'Children aged 13 and over count as adults for accommodation and rates.',
      'Extra beds and mattresses depend on availability and cost extra.',
    ],
  },
  {
    slug: 'pets',
    title: 'Pets',
    items: [
      'Pets are not allowed in guest rooms or any indoor accommodation.',
      'Pets are welcome in the resort’s designated outdoor areas only.',
      'Pets are not allowed in the swimming pool, the restaurants or the kitchens.',
      'Tell reception on arrival if you have brought a pet.',
    ],
  },
  {
    slug: 'food',
    title: 'Bringing your own food',
    items: [
      'You are welcome to bring your own food and drink.',
      'Eat in your room or in the designated dining areas.',
      'No corkage is charged on food and drink you bring, unless management says otherwise.',
    ],
  },
  {
    slug: 'payment',
    title: 'How you can pay',
    lead: 'On the property we accept:',
    items: [
      'Cash, in Philippine pesos',
      'GCash, to the resort’s official account or QR code',
      'Maya',
      'Bank transfer',
    ],
  },
  {
    slug: 'quiet-hours',
    title: 'Quiet hours',
    items: ['Quiet hours run from 10:00 PM to 7:00 AM, though this can vary.'],
  },
];
