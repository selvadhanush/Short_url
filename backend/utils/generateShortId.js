import { nanoid } from 'nanoid';

/**
 * Generates a 7-character alphanumeric short ID.
 * Uses nanoid for cryptographically strong randomness.
 */
const generateShortId = () => nanoid(7);

export default generateShortId;
