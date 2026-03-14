import { Router } from 'express';
import { body } from 'express-validator';
import { shortenUrl, generateQr } from '../controllers/urlController.js';
import rateLimiter from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/url/shorten
router.post(
    '/shorten',
    rateLimiter,
    [
        body('originalUrl')
            .notEmpty().withMessage('originalUrl is required.')
            .isURL({ require_protocol: true }).withMessage('Must be a valid URL including http(s)://'),
        body('customUrl')
            .optional()
            .isAlphanumeric().withMessage('Custom alias must be alphanumeric.')
            .isLength({ min: 3, max: 30 }).withMessage('Custom alias must be 3–30 characters.'),
        body('expireAt')
            .optional()
            .isISO8601().withMessage('expireAt must be a valid ISO 8601 date.')
            .toDate(),
    ],
    shortenUrl
);

// GET /api/url/qr/:shortId
router.get('/qr/:shortId', generateQr);

export default router;
