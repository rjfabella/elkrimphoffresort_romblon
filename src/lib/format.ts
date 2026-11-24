/** Philippine peso, no decimals - rates here are always whole pesos. */
export const peso = (amount: number) =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(amount);

/** "Up to 4 guests" / "Up to 2 guests" */
export const guests = (n: number) => `Up to ${n} guest${n === 1 ? '' : 's'}`;

/** Readable alt text from a photo key like "deluxe-double-room-3". */
export const altFromKey = (key: string, context: string) => {
  const cleaned = key.replace(/-\d+$/, '').replace(/-/g, ' ');
  return `${context} at El Krimphoff Resort - ${cleaned}`;
};
