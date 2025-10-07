import Redis from 'ioredis';

// const redis = new Redis({
//   host: process.env.REDIS_HOST,
//   port: Number(process.env.REDIS_PORT) || 6379,
//   password: process.env.REDIS_PASSWORD,
// });


 const redis = new Redis(process.env.REDIS_URL!)

redis.on('error', (error) => {
    console.log('Redis connection error:', error.message);
  });

  redis.on('connect', () => {
    console.log('Redis connecting...');
  });

  redis.on('ready', () => {
    console.log('Redis ready');
  });

export default redis;