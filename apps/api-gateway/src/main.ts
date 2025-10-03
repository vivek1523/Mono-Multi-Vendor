import express from 'express';
// import * as path from 'path';
import Cors from 'cors';
import Morgan from 'morgan';
import {rateLimit} from 'express-rate-limit';
import SwaggerUI from 'swagger-ui-express';
import Proxy from 'express-http-proxy';
import Axios from 'axios';
import CookieParser from 'cookie-parser';

const app = express();

app.use(
  Cors({
    origin: ['http://localhost:3000'],
    allowedHeaders: ["Authorization", "Content-Type"],
    credentials: true,
  })
);

app.use(Morgan("dev"));
app.use(express.json({limit: "100mb"}));
app.use(express.urlencoded({ limit: "100mb", extended: true}));
app.use(CookieParser());
app.set("trust proxy", 1);

const Limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: (request: any) => (request.user ? 1000 : 100),
  message: {error: "Too many request, Please try again later!"},
  standardHeaders: true,
  legacyHeaders: true,
  // keyGenerator: (request: any) => request.ip,
  // keyGenerator: (req, res): any => {
  //   return req.ip || req.socket.remoteAddress;
  // }
  // keyGenerator: ipKeyGenerator
  keyGenerator: (req: any) => {
    // Proper IP handling for IPv6 compatibility
    const forwarded = req.headers['x-forwarded-for'];
    const ip = forwarded 
      ? (typeof forwarded === 'string' ? forwarded.split(',')[0] : forwarded[0])
      : req.socket.remoteAddress || req.socket.remoteAddress;
    
    return ip?.replace(/^::ffff:/, '') || 'unknown';
  },
})

app.use(Limiter);

// app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.get('/gateway-health', (req, res) => {
  res.send({ message: 'Welcome to api-gateway!' });
});

app.use("/", Proxy("http://localhost:6001"));

const port = process.env.PORT || 8080;
const server = app.listen(port, () => {
  console.log(`Listening at http://localhost:${port}/api`);
});
server.on('error', console.error);
