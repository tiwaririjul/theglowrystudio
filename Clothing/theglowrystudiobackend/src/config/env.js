import 'dotenv/config';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  corsOrigin: process.env.CORS_ORIGIN || '*',

  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/app',

  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  redisTls: process.env.REDIS_TLS === 'true',

  jwtSecret: process.env.JWT_SECRET || 'dev_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  otpExpMinutes: parseInt(process.env.OTP_EXP_MINUTES || '10', 10),
};







