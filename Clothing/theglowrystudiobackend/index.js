import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import hpp from 'hpp';
import { bootstrap } from './src/loaders/bootstrap.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*', credentials: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());
app.use(hpp());

// health
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));

app.get("/health-check" , (req , res) => {
    res.status(200).json({message : "Health check passed"})
})

// v1 routes
import routerV1 from './src/routes/index.js';
app.use('/api/v1', routerV1);


// not found
app.use((req, res, _next) => {
  res.status(404).json({ message: 'Route not found', path: req.originalUrl });
});

// error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 4000;

// Start server after bootstrap
async function startServer() {
  try {
    await bootstrap();
    
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on port ${PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();


