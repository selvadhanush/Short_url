import { validationResult } from 'express-validator';
import QRCode from 'qrcode';
import Url from '../models/Url.js';
import generateShortId from '../utils/generateShortId.js';
import { getRedis } from '../utils/redisClient.js';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/url/shorten
// ──────────────────────────────────────────────────────────────────────────────
export const shortenUrl = async (req, res, next) => {
    try {
        // Validate request body
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { originalUrl, customUrl, expireAt } = req.body;

        // ── Duplicate URL handling ─────────────────────────────────────────────
        // If no custom alias is requested, check for existing entry with same originalUrl
        if (!customUrl) {
            const duplicate = await Url.findOne({ originalUrl, customUrl: null });
            if (duplicate) {
                // Reuse existing short link (skip expiry update, keep original behaviour)
                const shortUrl = `${BASE_URL}/${duplicate.shortId}`;
                const qrCode = await QRCode.toDataURL(shortUrl, {
                    width: 200,
                    margin: 2,
                    color: { dark: '#6c63ff', light: '#ffffff' },
                });
                return res.status(200).json({
                    success: true,
                    duplicate: true,
                    data: {
                        id: duplicate._id,
                        shortId: duplicate.shortId,
                        shortUrl,
                        originalUrl: duplicate.originalUrl,
                        qrCode,
                        expireAt: duplicate.expireAt,
                        clicks: duplicate.clicks,
                        createdAt: duplicate.createdAt,
                    },
                });
            }
        }

        // If custom alias requested → check it is not taken
        if (customUrl) {
            const existing = await Url.findOne({ shortId: customUrl });
            if (existing) {
                return res.status(409).json({
                    success: false,
                    error: `Custom alias "${customUrl}" is already taken. Choose another.`,
                });
            }
        }

        const shortId = customUrl || generateShortId();
        const shortUrl = `${BASE_URL}/${shortId}`;

        // Build document
        const urlDoc = await Url.create({
            originalUrl,
            shortId,
            customUrl: customUrl || null,
            expireAt: expireAt ? new Date(expireAt) : null,
        });

        // Generate QR code (base64 data URI)
        const qrCode = await QRCode.toDataURL(shortUrl, {
            width: 200,
            margin: 2,
            color: { dark: '#6c63ff', light: '#ffffff' },
        });

        res.status(201).json({
            success: true,
            data: {
                id: urlDoc._id,
                shortId: urlDoc.shortId,
                shortUrl,
                originalUrl: urlDoc.originalUrl,
                qrCode,
                expireAt: urlDoc.expireAt,
                clicks: 0,
                createdAt: urlDoc.createdAt,
            },
        });
    } catch (err) {
        next(err);
    }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /:shortId  →  redirect
// ──────────────────────────────────────────────────────────────────────────────
export const redirectUrl = async (req, res, next) => {
    try {
        const { shortId } = req.params;
        const redis = getRedis();

        // 1. Check Redis cache
        if (redis) {
            const cached = await redis.get(`url:${shortId}`);
            if (cached) {
                const { originalUrl, expireAt } = JSON.parse(cached);
                // Check expiry even when cached
                if (expireAt && new Date(expireAt) < new Date()) {
                    redis.del(`url:${shortId}`);
                    return res.status(410).json({ success: false, error: 'This link has expired.' });
                }
                // Async increment (fire-and-forget)
                Url.updateOne({ shortId }, { $inc: { clicks: 1 } }).exec();
                return res.redirect(originalUrl);
            }
        }

        // 2. Fetch from MongoDB
        const urlDoc = await Url.findOne({ shortId });
        if (!urlDoc) {
            return res.status(404).json({ success: false, error: 'Short URL not found.' });
        }

        // 3. Check expiry
        if (urlDoc.expireAt && urlDoc.expireAt < new Date()) {
            return res.status(410).json({ success: false, error: 'This link has expired.' });
        }

        // 4. Increment click count
        urlDoc.clicks += 1;
        await urlDoc.save();

        // 5. Cache in Redis (1 hour TTL)
        if (redis) {
            await redis.set(
                `url:${shortId}`,
                JSON.stringify({ originalUrl: urlDoc.originalUrl, expireAt: urlDoc.expireAt }),
                { ex: 3600 }
            );
        }

        // 6. Redirect
        res.redirect(urlDoc.originalUrl);
    } catch (err) {
        next(err);
    }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/url/qr/:shortId  →  generate QR on demand
// ──────────────────────────────────────────────────────────────────────────────
export const generateQr = async (req, res, next) => {
    try {
        const { shortId } = req.params;
        const shortUrl = `${BASE_URL}/${shortId}`;
        const qrCode = await QRCode.toDataURL(shortUrl, {
            width: 200,
            margin: 2,
            color: { dark: '#6c63ff', light: '#ffffff' },
        });
        res.status(200).json({ success: true, qrCode, shortUrl });
    } catch (err) {
        next(err);
    }
};
