import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    headers: { 'Content-Type': 'application/json' },
});

// ── URL ───────────────────────────────────────────────────────────────────────

/**
 * Shorten a URL.
 * @param {{ originalUrl: string, customUrl?: string, expireAt?: string }} payload
 */
export const shortenUrl = (payload) => API.post('/api/url/shorten', payload);

/**
 * Get QR code for a short ID.
 * @param {string} shortId
 */
export const getQrCode = (shortId) => API.get(`/api/url/qr/${shortId}`);

// ── Analytics ─────────────────────────────────────────────────────────────────

/**
 * Fetch analytics data (totalLinks, totalClicks, links[]).
 */
export const getAnalytics = () => API.get('/api/analytics');

export default API;
