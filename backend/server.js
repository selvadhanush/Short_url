import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import { connectRedis } from './utils/redisClient.js';
import urlRoutes from './routes/urlRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import { redirectUrl } from './controllers/urlController.js';
import errorHandler from './middleware/errorHandler.js';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── App ───────────────────────────────────────────────────────────────────────
const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Swagger ───────────────────────────────────────────────────────────────────
try {
    const swaggerDoc = YAML.load(path.join(__dirname, 'swagger.yaml'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
} catch (e) {
    console.warn('⚠️  swagger.yaml not found — /api-docs disabled.');
}

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/url', urlRoutes);
app.use('/api/analytics', analyticsRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ── Redirect (:shortId must come AFTER all /api routes) ──────────────────────
app.get('/:shortId', redirectUrl);

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
import { createServer } from 'http';

const server = createServer(app);
const startPort = parseInt(process.env.PORT || '5000', 10);

function listen(port) {
    server.listen(port, () => {
        console.log(`🚀 Server running on port ${port}`);
        console.log(`📑 Swagger docs → http://localhost:${port}/api-docs`);
    });
}

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        const nextPort = server.address()?.port + 1 || startPort + 1;
        console.warn(`⚠️  Port ${err.port || startPort} busy — retrying on ${nextPort}`);
        server.close(() => listen(nextPort));
    } else {
        throw err;
    }
});

connectDB().then(() => {
    connectRedis();
    listen(startPort);
});
