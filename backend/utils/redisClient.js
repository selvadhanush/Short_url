import { Redis } from '@upstash/redis';

let redisClient = null;
let redisAvailable = false;

const connectRedis = () => {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
        console.warn('⚠️  Upstash credentials not set — caching disabled.');
        return;
    }

    try {
        redisClient = new Redis({ url, token });
        redisAvailable = true;
        console.log('✅ Upstash Redis connected (REST)');
    } catch (err) {
        console.warn('⚠️  Upstash Redis init failed — running without cache:', err.message);
    }
};

const getRedis = () => (redisAvailable ? redisClient : null);

export { connectRedis, getRedis };
