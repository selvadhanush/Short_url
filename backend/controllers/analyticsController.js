import Url from '../models/Url.js';

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/analytics
// ──────────────────────────────────────────────────────────────────────────────
export const getAnalytics = async (req, res, next) => {
    try {
        const now = new Date();

        const [stats] = await Url.aggregate([
            {
                $group: {
                    _id: null,
                    totalLinks: { $sum: 1 },
                    totalClicks: { $sum: '$clicks' },
                    expiredLinks: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: ['$expireAt', null] },
                                        { $lt: ['$expireAt', now] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
        ]);

        const topLinks = await Url.find()
            .sort({ clicks: -1 })
            .limit(100)
            .select('shortId originalUrl clicks expireAt createdAt customUrl')
            .lean();

        const BASE = process.env.BASE_URL || 'http://localhost:5000';

        res.status(200).json({
            success: true,
            data: {
                totalLinks: stats?.totalLinks || 0,
                totalClicks: stats?.totalClicks || 0,
                expiredLinks: stats?.expiredLinks || 0,
                links: topLinks.map((l) => ({
                    ...l,
                    shortUrl: `${BASE}/${l.shortId}`,
                    isExpired: l.expireAt ? l.expireAt < now : false,
                })),
            },
        });
    } catch (err) {
        next(err);
    }
};
