/**
 * Bayside Restaurant menu.
 *
 * Transcribed 26 Nov 2026 from the ten menu sheets the client supplied in
 * REFERENCES/PRICING/RESTAURANT/. Prices are exactly as printed, in PHP.
 *
 * Corrections made to the source, all spelling only, never prices:
 *   - "Chicken Ceasar Salad"  -> Caesar
 *   - "Beef Brocolli"         -> Broccoli (the Mains sheet already spells it
 *                                "Beef Broccoli"; only the set-meal sheet
 *                                differs)
 *   - "Chopseuy"              -> Chopsuey (the source uses both spellings)
 * Flagged for the client, not corrected because it needs their answer:
 *   - The pizza sheet lists "Beef BBQ Pizza ... 495" twice. It appears once
 *     here. One of the two was probably meant to be a different pizza.
 * See docs/CLIENT-PREREQUISITE-GAPS.md.
 */

export interface MenuItem {
  name: string;
  /** Price in PHP. Null where the sheet groups several items under one price. */
  price: number | null;
  /** Shown under the name in a lighter weight, where the sheet had one. */
  note?: string;
}

export interface MenuSection {
  title: string;
  /** Shown under the section title. */
  note?: string;
  items: MenuItem[];
  /** Set meals carry their own inclusion lists instead of per-item prices. */
  sets?: { name: string; price: number; includes: string[] }[];
}

export const menuUpdated = '26 November 2026';

export const menu: MenuSection[] = [
  {
    title: 'All Day Breakfast',
    items: [
      { name: 'Omelette', price: 160 },
      { name: 'Bacsilog', price: 185 },
      { name: 'Chicsilog', price: 185 },
      { name: 'Longsilog', price: 185 },
      { name: 'Porksilog', price: 185 },
      { name: 'Hamsilog', price: 185 },
      { name: 'Hotsilog', price: 185 },
      { name: 'Tocilog', price: 185 },
      { name: 'Tapsilog', price: 200 },
      { name: 'English Breakfast', price: 260 },
      { name: 'Brewed Coffee', price: 85 },
    ],
  },
  {
    title: 'Appetizers',
    items: [
      { name: 'Angus Beef Burger with Fries', price: 335 },
      { name: 'Chillicon Fries', price: 295 },
      { name: 'French Fries', price: 195 },
      { name: 'Mojos', price: 195 },
      { name: 'Nachos', price: 265 },
      { name: 'Cheesy Vegetable Nachos', price: 235 },
      { name: 'Calamares', price: 275 },
      { name: 'Lumpiang Shanghai', price: 210 },
    ],
  },
  {
    title: 'Salads',
    items: [
      { name: 'Chicken Caesar Salad', price: 335 },
      { name: 'Garden Salad', price: 265 },
      { name: 'Potato Salad', price: 265 },
    ],
  },
  {
    title: 'Mains',
    items: [
      { name: 'Baby Back Ribs with rice', price: 265 },
      { name: 'Rib Eye Steak with mashed potato', price: 1305 },
      { name: 'Tenderloin Steak with mashed potato', price: 705 },
      { name: 'Burger Steak with rice', price: 245 },
      { name: 'Beef Broccoli', price: 335 },
      { name: 'Beef Steak', price: 305 },
      { name: 'Caldereta', price: 305 },
      { name: 'Bulalo', price: 595 },
      { name: 'Kare-Kare', price: 335 },
      { name: 'Crispy Kare-Kare', price: 335 },
      { name: 'Cordon Bleu', price: 290, note: 'with potato salad, fries or rice' },
      { name: 'Crispy Pata', price: 695 },
      { name: 'Lechon Kawali', price: 305 },
      { name: 'Chinese Style Pork Ribs', price: 305 },
      { name: 'Chinese Style Pork Patatim', price: 895, note: '800g' },
      { name: 'Pork Sinigang', price: 405 },
      { name: 'Pork Sisig', price: 260 },
      { name: 'Grilled Porkchop with rice', price: 210 },
      { name: 'Salted Pork', price: 295 },
    ],
  },
  {
    title: 'From the Sea',
    items: [
      { name: 'Fish and Chips', price: 285 },
      { name: 'Garlic Prawn', price: 405 },
      { name: 'Grilled Salmon with rice', price: 405 },
      { name: 'Grilled Tuna with rice', price: 405 },
      { name: 'Sinigang na Hipon', price: 405 },
      { name: 'Salmon Steak with potato salad', price: 405 },
      { name: 'Sinigang Salmon Belly', price: 405 },
      { name: 'Sinigang Salmon Ulo', price: 405 },
      { name: 'Spicy Squid', price: 405 },
    ],
  },
  {
    title: 'Choice of Chicken',
    items: [
      { name: 'Buffalo Wings', price: 275 },
      { name: 'Buttered Chicken', price: 275 },
      { name: 'Chicken Garlic Parmesan', price: 285 },
      { name: 'Korean Glazed Chicken', price: 275 },
      { name: 'Chicken Teriyaki', price: 295 },
      { name: 'Chicken Inasal with rice', price: 220 },
      { name: 'Salted Egg Fried Chicken', price: 290 },
      { name: 'Honey Glazed Chicken', price: 265 },
    ],
  },
  {
    title: 'Vegetable',
    items: [{ name: 'Chopsuey', price: 295 }],
  },
  {
    title: 'Choice of Pizza',
    items: [
      { name: 'Beef BBQ Pizza', price: 495 },
      { name: 'Shawarma Pizza', price: 495 },
      { name: 'Chicken Supreme Pizza', price: 475 },
      { name: 'Sisig Pizza', price: 475 },
      { name: 'Chicken Pizza', price: 445 },
      { name: 'Vegetarian Pizza', price: 425 },
      { name: 'Hawaiian Pizza', price: 415 },
      { name: 'Pepperoni Pizza', price: 415 },
      { name: 'Tuna Pizza', price: 415 },
    ],
  },
  {
    title: 'Choice of Noodles',
    items: [
      { name: 'Bihon', price: 150 },
      { name: 'Canton', price: 150 },
      { name: 'Canton Bihon', price: 150 },
      { name: 'Lomi', price: 150 },
      { name: 'Sotanghon', price: 180 },
      { name: 'Spaghetti', price: 200 },
      { name: 'Carbonara', price: 300 },
    ],
  },
  {
    title: 'Family Set Meals',
    note: 'Good for 5 to 6 guests',
    items: [],
    sets: [
      {
        name: 'Meat',
        price: 1935,
        includes: [
          'Beef Bulalo (1 share)',
          'Kare-Kare (1 share)',
          'Pork Sisig (1 share)',
          'Chopsuey (1 share)',
          'Plain Rice (2 shares)',
          'Iced Tea (2 pitchers)',
        ],
      },
      {
        name: 'Seafood',
        price: 1960,
        includes: [
          'Sinigang Salmon Belly (1 share)',
          'Spicy Squid (1 share)',
          'Garlic Prawn (1 share)',
          'Chopsuey (1 share)',
          'Plain Rice (2 shares)',
          'Iced Tea (2 pitchers)',
        ],
      },
      {
        name: 'Mixed',
        price: 2095,
        includes: [
          'Sinigang Salmon Belly (1 share)',
          'Crispy Kare-Kare (1 share)',
          'Buttered Chicken (1 share)',
          'Beef Broccoli (1 share)',
          'Chopsuey (1 share)',
          'Plain Rice (2 shares)',
          'Iced Tea (2 pitchers)',
        ],
      },
    ],
  },
  {
    title: 'Shakes & Pitchers',
    note: 'All 100',
    items: [
      { name: 'Avocado Shake', price: 100 },
      { name: 'Banana Shake', price: 100 },
      { name: 'Buko Shake', price: 100 },
      { name: 'Dragon Fruit Shake', price: 100 },
      { name: 'Mango Shake', price: 100 },
      { name: 'Papaya Shake', price: 100 },
      { name: 'Pineapple Shake', price: 100 },
      { name: 'Strawberry Shake', price: 100 },
      { name: 'Four Seasons Pitcher', price: 100 },
      { name: 'Iced Tea Pitcher', price: 100 },
      { name: 'Orange Juice Pitcher', price: 100 },
      { name: 'Pineapple Juice Pitcher', price: 100 },
    ],
  },
  {
    title: 'Mocktails',
    items: [
      { name: 'Apple Sparkle', price: 200, note: 'apple juice with soda water' },
      { name: 'Virgin Mango Bellini', price: 200, note: 'mango juice with ginger ale' },
      { name: 'Orange Sunrise', price: 200, note: 'orange juice with soda water' },
    ],
  },
  {
    title: 'Cocktails',
    items: [
      { name: 'Whisky', price: 200, note: 'Johnnie Walker' },
      { name: 'Whisky Coke', price: 220, note: 'Johnnie Walker with Coca-Cola' },
      { name: 'Gin', price: 200, note: "Gordon's London Dry" },
      { name: 'Gin Tonic', price: 220, note: "Gordon's London Dry with tonic water" },
      { name: 'Vodka', price: 200, note: 'Crystal Glacier' },
      { name: 'Vodka Tonic', price: 220, note: 'Crystal Glacier with tonic water' },
    ],
  },
  {
    title: 'Homemade Desserts',
    items: [
      { name: 'Ice Drop, Homemade Ice Buko', price: 30, note: 'mongo flavour' },
      { name: 'Ice Cream in Small Cups', price: 30 },
      { name: 'Fruit Salad & Mango Ice Candy', price: 30 },
      {
        name: 'Graham Bar',
        price: 60,
        note: 'fruit salad, ube cheese, rocky road, cookies and cream, mango, choco fudge, strawberry, coffee mocha',
      },
    ],
  },
];
