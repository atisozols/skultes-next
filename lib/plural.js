// Latvian plural helper: 1, 21, 31 … take the singular, everything else the plural.
export const isOne = (n) => n % 10 === 1 && n % 100 !== 11;
export const plural = (n, one, many) => `${n} ${isOne(n) ? one : many}`;
