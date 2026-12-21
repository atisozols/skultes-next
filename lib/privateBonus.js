// Private hall bonus: a percentage off private hall bookings, up to a cap of
// booking value, for one payment (which can cover several bookings). The API applies it at checkout (skultesapi
// utilities/bonuses.js splitPrivateDiscount); this copy only previews the
// discount in the cart, so keep the two in step.

export const RESERVATION_SECTION_ID = 'privata-zale';

/** Cents to "25.00" (decimal point everywhere). */
export const eur = (cents) => (cents / 100).toFixed(2);

/**
 * Spread the bonus over the cart in order. prices are cents; returns one
 * { base, discount } per price. Anything above the cap is full price.
 */
export function splitPrivateDiscount(prices, percent, available) {
  let left = Math.max(0, available || 0);
  return prices.map((price) => {
    const base = Math.min(price, left);
    left -= base;
    return { base, discount: Math.round((base * percent) / 100) };
  });
}

/** Scroll to the private hall booking section on Pārskats. */
export function scrollToReservation() {
  if (typeof document === 'undefined') return;
  document.getElementById(RESERVATION_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
